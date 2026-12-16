import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidBackup } from './trackerData.js';

const task = {
  id: 'task-1',
  title: 'Backup round-trip test',
  status: 'NOT STARTED',
  createdAt: '2026-12-16T00:00:00.000Z',
  startedAt: null,
  endedAt: null,
  elapsedMs: 0,
  events: [{ at: '2026-12-16T00:00:00.000Z', text: 'created' }]
};
const data = { tasks: [task] };

test('accepts the exact wrapper produced by AI Guruji export', () => {
  assert.equal(isValidBackup({
    app: 'AI Guruji',
    key: 'ai-guruji-work-tracker-v1',
    createdAt: '2026-12-16T00:00:00.000Z',
    data
  }), true);
});

test('rejects a wrapped backup for a different storage key', () => {
  assert.equal(isValidBackup({
    app: 'AI Guruji',
    key: 'some-other-record',
    createdAt: '2026-12-16T00:00:00.000Z',
    data
  }), false);
});

test('rejects a wrapped backup with invalid task data', () => {
  assert.equal(isValidBackup({
    app: 'AI Guruji',
    key: 'ai-guruji-work-tracker-v1',
    createdAt: '2026-12-16T00:00:00.000Z',
    data: { tasks: [{ ...task, status: 'UNKNOWN' }] }
  }), false);
});
