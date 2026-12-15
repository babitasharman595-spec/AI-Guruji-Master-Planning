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
