const DB_NAME = 'ai-guruji-durable-store';
const DB_VERSION = 1;
const RECORDS = 'records';
const BACKUPS = 'backups';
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

  return { open, get, put, migrateLegacy, createBackup, listBackups, restoreBackup };
}

export const durableStorage = createDurableStorage();
