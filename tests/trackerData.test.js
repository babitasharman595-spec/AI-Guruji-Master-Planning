import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidStoredData, isValidBackup } from '../src/trackerData.js';

const task = (overrides = {}) => ({
  id: 'task-1',
  title: 'टेस्ट काम',
  status: 'NOT STARTED',
  createdAt: '2026-12-14T10:00:00.000Z',
  startedAt: null,
  endedAt: null,
  elapsedMs: 0,
  tags: ['टेस्ट'],
  events: [{ at: '2026-12-14T10:00:00.000Z', text: 'बनाया गया' }],
  ...overrides
});
const backup = (tasks = [task()]) => ({ app: 'AI Guruji Master Tracker', version: 1, tasks });

test('accepts valid stored tracker data', () => assert.equal(isValidStoredData({ tasks: [task()] }), true));
test('accepts an empty task list and legacy tasks without tags', () => {
  assert.equal(isValidStoredData({ tasks: [] }), true);
  const legacy = task();
  delete legacy.tags;
  assert.equal(isValidStoredData({ tasks: [legacy] }), true);
});
test('rejects duplicate task IDs', () => assert.equal(isValidStoredData({ tasks: [task(), task()] }), false));
test('rejects invalid status, timestamps, and negative elapsed time', () => {
  assert.equal(isValidStoredData({ tasks: [task({ status: 'UNKNOWN' })] }), false);
  assert.equal(isValidStoredData({ tasks: [task({ createdAt: 'not-a-date' })] }), false);
  assert.equal(isValidStoredData({ tasks: [task({ startedAt: 'not-a-date' })] }), false);
  assert.equal(isValidStoredData({ tasks: [task({ endedAt: 'not-a-date' })] }), false);
  assert.equal(isValidStoredData({ tasks: [task({ startedAt: '2026-12-14T10:05:00Z', endedAt: '2026-12-14T10:10:00Z' })] }), false);
  assert.equal(isValidStoredData({ tasks: [task({ elapsedMs: -1 })] }), false);
});
test('rejects malformed tags and event history', () => {
  assert.equal(isValidStoredData({ tasks: [task({ tags: 'टेस्ट' })] }), false);
  assert.equal(isValidStoredData({ tasks: [task({ tags: [4] })] }), false);
  assert.equal(isValidStoredData({ tasks: [task({ events: [{ at: 'bad', text: 'x' }] })] }), false);
  assert.equal(isValidStoredData({ tasks: [task({ events: [{ at: '2026-12-14T10:00:00Z', text: 9 }] })] }), false);
});
test('rejects multiple running timers', () => {
  assert.equal(isValidStoredData({ tasks: [
    task({ startedAt: '2026-12-14T10:00:00Z' }),
    task({ id: 'task-2', startedAt: '2026-12-14T10:00:00Z' })
  ] }), false);
});
test('accepts only AI Guruji version 1 backup envelopes', () => {
  assert.equal(isValidBackup(backup()), true);
  assert.equal(isValidBackup({ ...backup(), app: 'Other App' }), false);
  assert.equal(isValidBackup({ ...backup(), version: 2 }), false);
  assert.equal(isValidBackup(backup([task({ elapsedMs: -2 })])), false);
});

test('rejects malformed root values and non-object tasks', () => {
  assert.equal(isValidStoredData(null), false);
  assert.equal(isValidStoredData({}), false);
  assert.equal(isValidStoredData({ tasks: [null] }), false);
  assert.equal(isValidStoredData({ tasks: ['task'] }), false);
});
test('rejects blank titles, missing creation dates, and malformed event collections', () => {
  assert.equal(isValidStoredData({ tasks: [task({ title: '   ' })] }), false);
  assert.equal(isValidStoredData({ tasks: [task({ createdAt: null })] }), false);
  assert.equal(isValidStoredData({ tasks: [task({ events: null })] }), false);
});
