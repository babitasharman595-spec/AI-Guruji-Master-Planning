import test from 'node:test';
import assert from 'node:assert/strict';
import { createSafeStorage } from '../src/storage.js';

function memoryStore() {
  const map = new Map();
  return {
    getItem: key => map.has(key) ? map.get(key) : null,
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: key => map.delete(key),
    key: index => [...map.keys()][index] ?? null,
    get length() { return map.size; }
  };
}

test('writes and reads JSON through persistent storage', () => {
  const storage = createSafeStorage({ storage: memoryStore() });
  assert.equal(storage.writeJSON('x', { a: 1 }).ok, true);
  assert.deepEqual(storage.readJSON('x', {}).value, { a: 1 });
});

test('falls back to memory when local storage is blocked', () => {
  const blocked = { getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); }, removeItem() {} };
  const storage = createSafeStorage({ storage: blocked });
  assert.equal(storage.writeJSON('x', { ok: true }).ok, true);
  assert.deepEqual(storage.readJSON('x', {}).value, { ok: true });
  assert.equal(storage.getStatus().mode, 'MEMORY');
});

test('runs the auto-backup callback and retains no more than three snapshots', () => {
  const storage = createSafeStorage({ storage: memoryStore() });
  const originalSetInterval = globalThis.setInterval;
  let scheduled;
  globalThis.setInterval = callback => { scheduled = callback; return 123; };
  const stop = storage.startAutoBackup('x', () => ({ value: 1 }));
  scheduled();
  stop();
  globalThis.setInterval = originalSetInterval;
  for (let i = 2; i <= 5; i += 1) storage.createBackup('x', { value: i });
  assert.equal(storage.getBackupKeys().length, 3);
  assert.deepEqual(JSON.parse(storage.getItem(storage.getBackupKeys()[0])).data, { value: 3 });
});

test('preserves corrupt data separately and recovers from a valid backup', () => {
  const storage = createSafeStorage({ storage: memoryStore() });
  storage.createBackup('x', { value: 'safe' });
  storage.setItem('x', '{bad json');
  const result = storage.readJSON('x', { value: 'default' }, value => typeof value?.value === 'string');
  assert.deepEqual(result.value, { value: 'safe' });
  assert.equal(result.recovered, true);
  assert.ok(result.corruptKey);
});

test('uses fallback if corrupt data has no valid backup', () => {
  const storage = createSafeStorage({ storage: memoryStore() });
  storage.setItem('x', 'not-json');
  const result = storage.readJSON('x', { safe: true });
  assert.deepEqual(result.value, { safe: true });
  assert.equal(result.recovered, true);
});

test('exports and restores a backup text round trip', () => {
  const storage = createSafeStorage({ storage: memoryStore() });
  const source = { tasks: [{ id: 'one' }] };
  const text = storage.exportBackupText('tracker', source);
  const restored = storage.restoreBackupText(text, 'tracker', value => Array.isArray(value?.tasks));
  assert.equal(restored.ok, true);
  assert.deepEqual(storage.readJSON('tracker', {}).value, source);
});

test('rejects invalid JSON and invalid data without overwriting existing data', () => {
  const storage = createSafeStorage({ storage: memoryStore() });
  storage.writeJSON('tracker', { tasks: [{ id: 'original' }] });
  assert.equal(storage.restoreBackupText('{invalid', 'tracker', () => true).ok, false);
  assert.equal(storage.restoreBackupText(JSON.stringify({ tasks: 'wrong' }), 'tracker', value => Array.isArray(value?.tasks)).ok, false);
  assert.deepEqual(storage.readJSON('tracker', {}).value, { tasks: [{ id: 'original' }] });
});
