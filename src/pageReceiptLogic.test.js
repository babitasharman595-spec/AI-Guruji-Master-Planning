import test from 'node:test';
import assert from 'node:assert/strict';
import { createSafeStorage } from './storage.js';
import { initialPageReceipts, savePageReceipts, loadPageReceipts } from './pageReceiptLogic.js';

function mapStorage() {
  const values = new Map();
  return {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key),
    key: index => [...values.keys()][index] ?? null,
    get length() { return values.size; }
  };
}

test('Page-02 saves receipt list and reads back identical content', () => {
  const storage = createSafeStorage({ storage: mapStorage() });
  const result = savePageReceipts(initialPageReceipts, storage);
  assert.equal(result.ok, true);
  assert.equal(result.verified, true);
  assert.deepEqual(loadPageReceipts(storage).value, initialPageReceipts);
});

test('Page-02 rejects invalid receipt data without writing it', () => {
  const storage = createSafeStorage({ storage: mapStorage() });
  const result = savePageReceipts([{ id: 'PAGE-02', name: 'x' }], storage);
  assert.equal(result.ok, false);
  assert.equal(result.mode, 'ERROR');
});

test('Page-02 exposes total storage failure as ERROR', () => {
  const brokenMemory = { getItem() { return null; }, setItem() { throw new Error('simulated storage failure'); }, removeItem() {}, key() { return null; }, length: 0 };
  const storage = createSafeStorage({ storage: null, memoryStorage: brokenMemory });
  const result = savePageReceipts(initialPageReceipts, storage);
  assert.equal(result.ok, false);
  assert.equal(result.error, 'simulated storage failure');
});
