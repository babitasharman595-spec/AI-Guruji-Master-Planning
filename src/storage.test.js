import test from 'node:test';
import assert from 'node:assert/strict';
import { createSafeStorage } from './storage.js';

function makeStorage() {
  const values = new Map();
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); },
    key(index) { return [...values.keys()][index] ?? null; },
    get length() { return values.size; }
  };
}

const validTasks = { tasks: [] };
const validate = value => Boolean(value && Array.isArray(value.tasks));

test('restores an app backup only when its storage key matches', () => {
  const storage = createSafeStorage({ storage: makeStorage() });
  const backup = JSON.stringify({
    app: 'AI Guruji',
    key: 'ai-guruji-work-tracker-v1',
    createdAt: '2026-12-16T00:00:00.000Z',
    data: validTasks
  });

  const result = storage.restoreBackupText(backup, 'ai-guruji-work-tracker-v1', validate);
  assert.equal(result.ok, true);
  assert.deepEqual(storage.readJSON('ai-guruji-work-tracker-v1', null).value, validTasks);
});

test('rejects an app backup for a different storage key without changing existing data', () => {
  const storage = createSafeStorage({ storage: makeStorage() });
  const existing = { tasks: [{ id: 'keep-this-record' }] };
  storage.writeJSON('ai-guruji-work-tracker-v1', existing);
  const backup = JSON.stringify({
    app: 'AI Guruji',
    key: 'some-other-storage-key',
    createdAt: '2026-12-16T00:00:00.000Z',
    data: validTasks
  });

  const result = storage.restoreBackupText(backup, 'ai-guruji-work-tracker-v1', validate);
  assert.equal(result.ok, false);
  assert.deepEqual(storage.readJSON('ai-guruji-work-tracker-v1', null).value, existing);
});

test('continues to accept the legacy plain-data backup format', () => {
  const storage = createSafeStorage({ storage: makeStorage() });
  const result = storage.restoreBackupText(JSON.stringify(validTasks), 'ai-guruji-work-tracker-v1', validate);
  assert.equal(result.ok, true);
  assert.deepEqual(result.data, validTasks);
});
