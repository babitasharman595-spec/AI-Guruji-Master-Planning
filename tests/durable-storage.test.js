import test from 'node:test';
import assert from 'node:assert/strict';
import { indexedDB } from 'fake-indexeddb';
import { createDurableStorage, collectLegacyEntries } from '../src/durableStorage.js';

function memoryStorage(entries = []) {
  const values = new Map(entries);
  return {
    get length() { return values.size; },
    key(index) { return [...values.keys()][index] ?? null; },
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); }
  };
}

test('legacy migration selects only app records and preserves source', () => {
  const storage = memoryStorage([
    ['ai-guruji-work-tracker-v1', '{"tasks":[]}'],
    ['ai-guruji-page-receipts-v1', '[]'],
    ['unrelated-app-secret', 'must-not-be-copied']
  ]);
  const result = collectLegacyEntries(storage);
  assert.deepEqual(result.map(item => item.key), [
    'ai-guruji-work-tracker-v1',
    'ai-guruji-page-receipts-v1'
  ]);
  assert.equal(storage.getItem('ai-guruji-work-tracker-v1'), '{"tasks":[]}');
  assert.equal(storage.getItem('unrelated-app-secret'), 'must-not-be-copied');
});

test('unavailable legacy storage is handled safely', () => {
  assert.deepEqual(collectLegacyEntries(null), []);
  const broken = {
    get length() { throw new Error('storage blocked'); },
    key() { return null; },
    getItem() { return null; }
  };
  assert.deepEqual(collectLegacyEntries(broken), []);
});

test('IndexedDB put/get and non-destructive migration work', async () => {
  const storage = createDurableStorage({ indexedDB });
  const legacy = memoryStorage([
    ['ai-guruji-work-tracker-v1', '{"tasks":[{"id":"t1"}]}']
  ]);
  const migration = await storage.migrateLegacy(legacy);
  assert.deepEqual(migration, { ok: true, scanned: 1, migrated: 1, sourcePreserved: true });
  assert.equal(await storage.get('ai-guruji-work-tracker-v1'), '{"tasks":[{"id":"t1"}]}');
  await storage.put('current', '{"ready":true}');
  assert.equal(await storage.get('current'), '{"ready":true}');
  assert.equal(legacy.getItem('ai-guruji-work-tracker-v1'), '{"tasks":[{"id":"t1"}]}');
});

test('backup snapshots can be listed and restored', async () => {
  const storage = createDurableStorage({ indexedDB });
  await storage.put('task-list', '{"tasks":["keep"]}');
  const backup = await storage.createBackup('test');
  await storage.put('task-list', '{"tasks":["changed"]}');
  const listed = await storage.listBackups();
  assert.ok(listed.some(item => item.id === backup.id));
  const target = memoryStorage();
  const restored = await storage.restoreBackup(backup.id, target);
  assert.equal(restored.ok, true);
  assert.equal(await storage.get('task-list'), '{"tasks":["keep"]}');
  assert.equal(target.getItem('task-list'), '{"tasks":["keep"]}');
});

test('backup retention is bounded to ten snapshots', async () => {
  const storage = createDurableStorage({ indexedDB });
  for (let i = 0; i < 12; i += 1) {
    await storage.put('counter', String(i));
    await storage.createBackup('retention-test');
  }
  assert.equal((await storage.listBackups()).length, 10);
});


test('durable outbox is idempotent and preserves the first event payload', async () => {
  const storage = createDurableStorage({ indexedDB });
  const event = {
    eventId: 'evt-idempotent-001', entityId: 'task-1', deviceId: 'device-1',
    workerId: 'worker-1', sequence: 1, payloadHash: 'sha256-example',
    payload: { status: 'IN PROGRESS' }
  };
  assert.deepEqual(await storage.enqueueOutboxEvent(event), { ok: true, inserted: true, eventId: event.eventId });
  assert.deepEqual(await storage.enqueueOutboxEvent({ ...event, payload: { status: 'COMPLETE' } }), { ok: true, inserted: false, eventId: event.eventId });
  const queued = await storage.listOutboxEvents();
  const saved = queued.find(item => item.eventId === event.eventId);
  assert.deepEqual(saved.payload, { status: 'IN PROGRESS' });
  assert.equal(saved.syncState, 'PENDING');
});

test('outbox retry uses bounded exponential backoff and records the error', async () => {
  const storage = createDurableStorage({ indexedDB });
  const eventId = 'evt-retry-001';
  await storage.enqueueOutboxEvent({
    eventId, entityId: 'task-2', deviceId: 'device-1', workerId: 'worker-1',
    sequence: 2, payloadHash: 'hash-2', payload: { title: 'Offline task' }
  });
  const first = await storage.scheduleOutboxRetry(eventId, 'offline', { now: 1000, baseDelayMs: 1000, maxDelayMs: 3000 });
  assert.equal(first.attempts, 1);
  assert.equal(first.syncState, 'RETRY_WAIT');
  assert.equal(first.nextAttemptAt, new Date(2000).toISOString());
  const second = await storage.scheduleOutboxRetry(eventId, 'still offline', { now: 1000, baseDelayMs: 1000, maxDelayMs: 3000 });
  assert.equal(second.attempts, 2);
  assert.equal(second.nextAttemptAt, new Date(3000).toISOString());
  assert.equal(second.lastError, 'still offline');
});

test('outbox conflicts move to NEEDS_REVIEW and are not silently removed', async () => {
  const storage = createDurableStorage({ indexedDB });
  const eventId = 'evt-conflict-001';
  await storage.enqueueOutboxEvent({
    eventId, entityId: 'protected-record', deviceId: 'device-1', workerId: 'worker-1',
    sequence: 3, payloadHash: 'hash-3', payload: { permission: 'change' }
  });
  const reviewed = await storage.markOutboxNeedsReview(eventId, 'Concurrent protected-record update');
  assert.equal(reviewed.syncState, 'NEEDS_REVIEW');
  assert.equal((await storage.listOutboxEvents()).some(item => item.eventId === eventId), true);
});

test('outbox event can only be removed after explicit server acknowledgement', async () => {
  const storage = createDurableStorage({ indexedDB });
  const eventId = 'evt-ack-001';
  await storage.enqueueOutboxEvent({
    eventId, entityId: 'task-4', deviceId: 'device-1', workerId: 'worker-1',
    sequence: 4, payloadHash: 'hash-4', payload: { status: 'COMPLETE' }
  });
  await assert.rejects(() => storage.acknowledgeOutboxEvent(eventId, { acknowledged: false }), /acknowledgement is required/);
  assert.equal((await storage.listOutboxEvents()).some(item => item.eventId === eventId), true);
  const claimed = await storage.claimOutboxEvent(eventId, { now: 1000, leaseId: 'lease-ack-1' });
  assert.equal(claimed.syncState, 'IN_FLIGHT');
  await assert.rejects(() => storage.acknowledgeOutboxEvent(eventId, {
    acknowledged: true, eventId, payloadHash: 'wrong-hash', leaseId: 'lease-ack-1', serverReceipt: 'receipt-1'
  }), /does not match/);
  assert.equal((await storage.listOutboxEvents()).some(item => item.eventId === eventId), true);
  await storage.acknowledgeOutboxEvent(eventId, {
    acknowledged: true, eventId, payloadHash: 'hash-4', leaseId: 'lease-ack-1', serverReceipt: 'receipt-1'
  });
  assert.equal((await storage.listOutboxEvents()).some(item => item.eventId === eventId), false);
});

test('outbox rejects incomplete event identity and sequence metadata', async () => {
  const storage = createDurableStorage({ indexedDB });
  await assert.rejects(() => storage.enqueueOutboxEvent({ eventId: 'bad' }), /entityId is required/);
});


test('outbox claim leases prevent duplicate processing until expiry', async () => {
  const storage = createDurableStorage({ indexedDB });
  const eventId = 'evt-lease-001';
  await storage.enqueueOutboxEvent({
    eventId, entityId: 'task-lease', deviceId: 'device-1', workerId: 'worker-1',
    sequence: 5, payloadHash: 'lease-hash', payload: { title: 'Lease test' }
  });
  const first = await storage.claimOutboxEvent(eventId, { now: 1000, leaseId: 'lease-one', leaseMs: 5000 });
  assert.equal(first.leaseId, 'lease-one');
  assert.equal(first.syncState, 'IN_FLIGHT');
  assert.equal(await storage.claimOutboxEvent(eventId, { now: 2000, leaseId: 'lease-two' }), null);
  const reclaimed = await storage.claimOutboxEvent(eventId, { now: 6000, leaseId: 'lease-two' });
  assert.equal(reclaimed.leaseId, 'lease-two');
});

test('outbox items in NEEDS_REVIEW cannot be claimed', async () => {
  const storage = createDurableStorage({ indexedDB });
  const eventId = 'evt-review-lease-001';
  await storage.enqueueOutboxEvent({
    eventId, entityId: 'protected', deviceId: 'device-1', workerId: 'worker-1',
    sequence: 6, payloadHash: 'review-hash', payload: { protected: true }
  });
  await storage.markOutboxNeedsReview(eventId, 'Owner review required');
  assert.equal(await storage.claimOutboxEvent(eventId, { now: 1000 }), null);
});


test('legacy migration is repeatable and never overwrites a newer durable record', async () => {
  const storage = createDurableStorage({ indexedDB });
  const legacy = memoryStorage([
    ['ai-guruji-work-tracker-v1', '{"tasks":[{"id":"legacy"}]}'],
    ['ai-guruji-page-receipts-v1', '[{"id":"receipt-1"}]']
  ]);
  await storage.put('ai-guruji-work-tracker-v1', '{"tasks":[{"id":"newer"}]}');
  const first = await storage.migrateLegacy(legacy);
  const second = await storage.migrateLegacy(legacy);
  assert.deepEqual(first, { ok: true, scanned: 2, migrated: 1, sourcePreserved: true });
  assert.deepEqual(second, { ok: true, scanned: 2, migrated: 0, sourcePreserved: true });
  assert.equal(await storage.get('ai-guruji-work-tracker-v1'), '{"tasks":[{"id":"newer"}]}');
  assert.equal(await storage.get('ai-guruji-page-receipts-v1'), '[{"id":"receipt-1"}]');
  assert.equal(legacy.getItem('ai-guruji-work-tracker-v1'), '{"tasks":[{"id":"legacy"}]}');
});

test('backup restore keeps records created after the backup snapshot', async () => {
  const storage = createDurableStorage({ indexedDB });
  await storage.put('before', 'original');
  const backup = await storage.createBackup('restore-preservation');
  await storage.put('after', 'new-record');
  await storage.put('before', 'changed');
  await storage.restoreBackup(backup.id, memoryStorage());
  assert.equal(await storage.get('before'), 'original');
  assert.equal(await storage.get('after'), 'new-record');
});
