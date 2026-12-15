import test from 'node:test';
import assert from 'node:assert/strict';
import { collectLegacyEntries } from '../src/durableStorage.js';

function memoryStorage(entries) {
  const values = new Map(entries);
  return {
    get length() { return values.size; },
    key(index) { return [...values.keys()][index] ?? null; },
    getItem(key) { return values.has(key) ? values.get(key) : null; }
  };
}

test('legacy migration selects AI Guruji records without modifying source storage', () => {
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

test('legacy migration safely handles unavailable storage', () => {
  assert.deepEqual(collectLegacyEntries(null), []);
  const broken = {
    get length() { throw new Error('storage blocked'); },
    key() { return null; },
    getItem() { return null; }
  };
  assert.deepEqual(collectLegacyEntries(broken), []);
});
