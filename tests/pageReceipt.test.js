import test from 'node:test';
import assert from 'node:assert/strict';
import { createSafeStorage } from '../src/storage.js';
import { PAGE_RECEIPTS_KEY, initialPageReceipts, loadPageReceipts, savePageReceipts } from '../src/pageReceiptLogic.js';

function persistentStore() {
  const map = new Map();
  return {
    getItem: key => map.has(key) ? map.get(key) : null,
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: key => map.delete(key),
    key: index => [...map.keys()][index] ?? null,
    get length() { return map.size; }
  };
}

test('Page 02 receipt save/read-back acceptance', () => {
  const storage = createSafeStorage({ storage: persistentStore() });
  const updated = initialPageReceipts.map(item => ({ ...item }));
  updated[1] = { ...updated[1], evidence: 'Acceptance test record' };
  const saved = savePageReceipts(updated, storage);
  assert.equal(saved.ok, true);
  assert.deepEqual(loadPageReceipts(storage).value, updated);
  assert.equal(storage.getItem(PAGE_RECEIPTS_KEY) !== null, true);
});

test('Page 02 receipt reports temporary memory mode when persistent storage is blocked', () => {
  const blocked = { getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); }, removeItem() {} };
  const storage = createSafeStorage({ storage: blocked });
  const saved = savePageReceipts(initialPageReceipts, storage);
  assert.equal(saved.ok, true);
  assert.equal(saved.mode, 'MEMORY');
  assert.deepEqual(loadPageReceipts(storage).value, initialPageReceipts);
});

test('Page 02 receipt rejects invalid data without overwriting saved data', () => {
  const storage = createSafeStorage({ storage: persistentStore() });
  assert.equal(savePageReceipts(initialPageReceipts, storage).ok, true);
  const rejected = savePageReceipts({ invalid: true }, storage);
  assert.equal(rejected.ok, false);
  assert.deepEqual(loadPageReceipts(storage).value, initialPageReceipts);
});
