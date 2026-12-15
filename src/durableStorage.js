const DB_NAME = 'ai-guruji-durable-store';
const DB_VERSION = 2;
const RECORDS = 'records';
const BACKUPS = 'backups';
const OUTBOX = 'outbox';
const MAX_DURABLE_BACKUPS = 10;

function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('IndexedDB request failed'));
  });
}

function transactionDone(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = transaction.onerror = () => reject(transaction.error || new Error('IndexedDB transaction failed'));
  });
}

export function collectLegacyEntries(storage, prefix = 'ai-guruji-') {
  if (!storage) return [];
  const entries = [];
  try {
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (key && key.startsWith(prefix)) {
        const value = storage.getItem(key);
        if (value !== null) entries.push({ key, value });
      }
    }
  } catch {
    return [];
  }
  return entries;
}

export function createDurableStorage(options = {}) {
  const indexedDBApi = options.indexedDB ?? globalThis.indexedDB;
  let databasePromise;

  function open() {
    if (!indexedDBApi) return Promise.reject(new Error('IndexedDB is not available in this WebView.'));
    if (databasePromise) return databasePromise;
    databasePromise = new Promise((resolve, reject) => {
      const request = indexedDBApi.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(RECORDS)) db.createObjectStore(RECORDS, { keyPath: 'key' });
        if (!db.objectStoreNames.contains(BACKUPS)) db.createObjectStore(BACKUPS, { keyPath: 'id' });
        if (!db.objectStoreNames.contains(OUTBOX)) db.createObjectStore(OUTBOX, { keyPath: 'eventId' });
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => db.close();
        resolve(db);
      };
      request.onerror = () => reject(request.error || new Error('Could not open durable database.'));
      request.onblocked = () => reject(new Error('Database upgrade is blocked by another open app tab.'));
    }).catch(error => {
      databasePromise = null;
      throw error;
    });
    return databasePromise;
  }

  async function get(key) {
    const db = await open();
    const tx = db.transaction(RECORDS, 'readonly');
    const result = await requestResult(tx.objectStore(RECORDS).get(key));
    await transactionDone(tx);
    return result ? result.value : null;
  }

  async function put(key, value) {
    const db = await open();
    const tx = db.transaction(RECORDS, 'readwrite');
    tx.objectStore(RECORDS).put({ key, value, updatedAt: new Date().toISOString(), schemaVersion: 1 });
    await transactionDone(tx);
    return { ok: true, key };
  }

  async function migrateLegacy(storage) {
    const entries = collectLegacyEntries(storage);
    const db = await open();
    const readTx = db.transaction(RECORDS, 'readonly');
    const readDone = transactionDone(readTx);
    const existingRecords = await requestResult(readTx.objectStore(RECORDS).getAll());
    await readDone;
    const existingKeys = new Set(existingRecords.map(record => record.key));
    const missing = entries.filter(entry => !existingKeys.has(entry.key));
    const writeTx = db.transaction(RECORDS, 'readwrite');
    const writeDone = transactionDone(writeTx);
    for (const entry of missing) {
      writeTx.objectStore(RECORDS).put({ key: entry.key, value: entry.value, updatedAt: new Date().toISOString(), schemaVersion: 1, migratedFrom: 'localStorage' });
    }
    await writeDone;
    return { ok: true, scanned: entries.length, migrated: missing.length, sourcePreserved: true };
  }

  async function createBackup(label = 'manual') {
    const db = await open();
    const readTx = db.transaction(RECORDS, 'readonly');
    const records = await requestResult(readTx.objectStore(RECORDS).getAll());
    await transactionDone(readTx);
    const id = 'backup-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    const backup = { id, label, createdAt: new Date().toISOString(), schemaVersion: 1, records };
    const writeTx = db.transaction(BACKUPS, 'readwrite');
    const store = writeTx.objectStore(BACKUPS);
    store.put(backup);
    const existing = await requestResult(store.getAll());
    existing
      .filter(item => item.id !== id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(MAX_DURABLE_BACKUPS - 1)
      .forEach(item => store.delete(item.id));
    await transactionDone(writeTx);
    return { ok: true, id, recordCount: records.length };
  }

  async function listBackups() {
    const db = await open();
    const tx = db.transaction(BACKUPS, 'readonly');
    const records = await requestResult(tx.objectStore(BACKUPS).getAll());
    await transactionDone(tx);
    return records.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async function restoreBackup(id, storage) {
    const db = await open();
    const tx = db.transaction(BACKUPS, 'readonly');
    const backup = await requestResult(tx.objectStore(BACKUPS).get(id));
    await transactionDone(tx);
    if (!backup || backup.schemaVersion !== 1 || !Array.isArray(backup.records)) {
      throw new Error('Backup is missing or has an unsupported format.');
    }
    const writeTx = db.transaction(RECORDS, 'readwrite');
    const store = writeTx.objectStore(RECORDS);
    for (const record of backup.records) {
      if (record && typeof record.key === 'string' && typeof record.value === 'string') {
        store.put({ ...record, updatedAt: new Date().toISOString(), restoredFrom: id });
        try { storage?.setItem(record.key, record.value); } catch { /* IndexedDB remains the durable copy. */ }
      }
    }
    await transactionDone(writeTx);
    return { ok: true, restored: backup.records.length };
  }

  async function enqueueOutboxEvent(event) {
    if (!event || typeof event.eventId !== 'string' || !event.eventId.trim()) throw new Error('eventId is required.');
    for (const field of ['entityId', 'deviceId', 'workerId', 'payloadHash']) {
      if (typeof event[field] !== 'string' || !event[field].trim()) throw new Error(field + ' is required.');
    }
    if (!Number.isSafeInteger(event.sequence) || event.sequence < 0) throw new Error('sequence must be a non-negative safe integer.');
    if (event.payload === undefined) throw new Error('payload is required.');
    const db = await open();
    const tx = db.transaction(OUTBOX, 'readwrite');
    const store = tx.objectStore(OUTBOX);
    let inserted = false;
    const existingRequest = store.get(event.eventId);
    existingRequest.onsuccess = () => {
      if (!existingRequest.result) {
        store.put({
          eventId: event.eventId,
          entityId: event.entityId,
          deviceId: event.deviceId,
          workerId: event.workerId,
          createdAt: event.createdAt || new Date().toISOString(),
          schemaVersion: Number.isSafeInteger(event.schemaVersion) ? event.schemaVersion : 1,
          sequence: event.sequence,
          payloadHash: event.payloadHash,
          payload: event.payload,
          syncState: 'PENDING',
          attempts: 0,
          nextAttemptAt: null,
          lastError: null
        });
        inserted = true;
      }
    };
    await transactionDone(tx);
    return { ok: true, inserted, eventId: event.eventId };
  }

  async function listOutboxEvents() {
    const db = await open();
    const tx = db.transaction(OUTBOX, 'readonly');
    const events = await requestResult(tx.objectStore(OUTBOX).getAll());
    await transactionDone(tx);
    return events.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.sequence - b.sequence);
  }

  async function scheduleOutboxRetry(eventId, error, options = {}) {
    const baseDelayMs = Number.isFinite(options.baseDelayMs) ? Math.max(0, options.baseDelayMs) : 1000;
    const maxDelayMs = Number.isFinite(options.maxDelayMs) ? Math.max(baseDelayMs, options.maxDelayMs) : 300000;
    const now = Number.isFinite(options.now) ? options.now : Date.now();
    const db = await open();
    const tx = db.transaction(OUTBOX, 'readwrite');
    const store = tx.objectStore(OUTBOX);
    const request = store.get(eventId);
    let updated = null;
    request.onsuccess = () => {
      const current = request.result;
      if (!current) return;
      const attempts = current.attempts + 1;
      const delay = Math.min(maxDelayMs, baseDelayMs * (2 ** Math.min(attempts - 1, 20)));
      updated = { ...current, attempts, syncState: 'RETRY_WAIT', nextAttemptAt: new Date(now + delay).toISOString(), lastError: String(error || 'Network request failed') };
      store.put(updated);
    };
    await transactionDone(tx);
    return updated;
  }

  async function markOutboxNeedsReview(eventId, reason) {
    const db = await open();
    const tx = db.transaction(OUTBOX, 'readwrite');
    const store = tx.objectStore(OUTBOX);
    const request = store.get(eventId);
    let updated = null;
    request.onsuccess = () => {
      if (!request.result) return;
      updated = { ...request.result, syncState: 'NEEDS_REVIEW', reviewReason: String(reason || 'Conflict requires owner review') };
      store.put(updated);
    };
    await transactionDone(tx);
    return updated;
  }

  async function claimOutboxEvent(eventId, options = {}) {
    const now = Number.isFinite(options.now) ? options.now : Date.now();
    const leaseMs = Number.isFinite(options.leaseMs) ? Math.max(1000, options.leaseMs) : 30000;
    const leaseId = typeof options.leaseId === 'string' && options.leaseId.trim()
      ? options.leaseId : 'lease-' + now + '-' + Math.random().toString(36).slice(2, 8);
    const db = await open();
    const tx = db.transaction(OUTBOX, 'readwrite');
    const store = tx.objectStore(OUTBOX);
    const request = store.get(eventId);
    let claimed = null;
    request.onsuccess = () => {
      const current = request.result;
      if (!current || current.syncState === 'NEEDS_REVIEW') return;
      const retryDue = current.syncState === 'RETRY_WAIT' && (!current.nextAttemptAt || Date.parse(current.nextAttemptAt) <= now);
      const leaseExpired = current.syncState === 'IN_FLIGHT' && Number(current.leaseExpiresAt) <= now;
      const available = current.syncState === 'PENDING' || retryDue || leaseExpired;
      if (!available) return;
      claimed = { ...current, syncState: 'IN_FLIGHT', leaseId, leaseExpiresAt: now + leaseMs, claimedAt: new Date(now).toISOString() };
      store.put(claimed);
    };
    await transactionDone(tx);
    return claimed;
  }

  async function acknowledgeOutboxEvent(eventId, acknowledgement) {
    if (!acknowledgement || acknowledgement.acknowledged !== true) throw new Error('A confirmed server acknowledgement is required before removing an outbox event.');
    if (acknowledgement.eventId !== eventId || typeof acknowledgement.payloadHash !== 'string' || !acknowledgement.payloadHash || typeof acknowledgement.leaseId !== 'string' || !acknowledgement.leaseId || typeof acknowledgement.serverReceipt !== 'string' || !acknowledgement.serverReceipt) {
      throw new Error('Server acknowledgement must match eventId, payloadHash, leaseId, and include a serverReceipt.');
    }
    const db = await open();
    const tx = db.transaction(OUTBOX, 'readwrite');
    const store = tx.objectStore(OUTBOX);
    const request = store.get(eventId);
    let removed = false;
    request.onsuccess = () => {
      const current = request.result;
      if (!current || current.syncState !== 'IN_FLIGHT' || current.leaseId !== acknowledgement.leaseId || current.payloadHash !== acknowledgement.payloadHash) return;
      store.delete(eventId);
      removed = true;
    };
    await transactionDone(tx);
    if (!removed) throw new Error('Acknowledgement does not match the current outbox event lease and payload.');
    return { ok: true, eventId, serverReceipt: acknowledgement.serverReceipt };
  }

  return { open, get, put, migrateLegacy, createBackup, listBackups, restoreBackup, enqueueOutboxEvent, listOutboxEvents, scheduleOutboxRetry, markOutboxNeedsReview, claimOutboxEvent, acknowledgeOutboxEvent };
}

export const durableStorage = createDurableStorage();
