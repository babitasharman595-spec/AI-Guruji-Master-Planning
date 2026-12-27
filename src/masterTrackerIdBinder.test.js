import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MASTER_TRACKER_BOUND_IDS,
  attachTrackerWindow,
  createTrackerEntryId,
  isValidTrackerBinding,
  getTrackerWindowStatus
} from './masterTrackerIdBinder.js';

test('binds the supplied Master and Page-4 ticket references', () => {
  const binding = attachTrackerWindow('2026-12-16T10:00:00.000Z');
  assert.equal(binding.masterTicketId, '3f9f8108-e8b');
  assert.equal(binding.page4TicketId, 't-v1');
  assert.equal(isValidTrackerBinding(binding), true);
});

test('creates a 24-to-30 hour window without changing trigger cadence', () => {
  const binding = attachTrackerWindow('2026-12-16T10:00:00.000Z');
  assert.equal(Date.parse(binding.window24hEnd) - Date.parse(binding.windowStart), 24 * 3600000);
  assert.equal(Date.parse(binding.window30hEnd) - Date.parse(binding.windowStart), 30 * 3600000);
});

test('preserves reported elapsed values as references only', () => {
  const binding = attachTrackerWindow('2026-12-16T10:00:00.000Z');
  assert.deepEqual(binding.referenceSnapshot, {
    masterElapsed: MASTER_TRACKER_BOUND_IDS.elapsedReported,
    page4Elapsed: MASTER_TRACKER_BOUND_IDS.page4ElapsedReported,
    lastCheck: MASTER_TRACKER_BOUND_IDS.lastCheckReported
  });
});

test('rejects invalid start timestamps rather than silently replacing them', () => {
  assert.throws(() => attachTrackerWindow('not-a-date'), /Invalid tracker window/);
});

test('creates distinct tracker entry IDs', () => {
  assert.notEqual(createTrackerEntryId(), createTrackerEntryId());
});

test('reports the correct live 24–30 hour window state', () => {
  const binding = attachTrackerWindow('2026-12-16T00:00:00.000Z');
  assert.equal(getTrackerWindowStatus(binding, Date.parse('2026-12-16T12:00:00.000Z')), 'MINIMUM WINDOW RUNNING');
  assert.equal(getTrackerWindowStatus(binding, Date.parse('2026-12-17T01:00:00.000Z')), '24H MINIMUM REACHED');
  assert.equal(getTrackerWindowStatus(binding, Date.parse('2026-12-17T07:00:00.000Z')), '30H LIMIT REACHED');
  assert.equal(getTrackerWindowStatus({}, Date.now()), 'NOT VERIFIED');
});

test('rejects a saved binding whose 24-hour boundary was altered', () => {
  const binding = attachTrackerWindow('2026-12-16T10:00:00.000Z');
  binding.window24hEnd = new Date(Date.parse(binding.window24hEnd) + 60000).toISOString();
  assert.equal(isValidTrackerBinding(binding), false);
});

test('rejects a saved binding whose 30-hour boundary was altered', () => {
  const binding = attachTrackerWindow('2026-12-16T10:00:00.000Z');
  binding.window30hEnd = new Date(Date.parse(binding.window30hEnd) - 60000).toISOString();
  assert.equal(isValidTrackerBinding(binding), false);
});

test('rejects a saved binding with a mismatched window label', () => {
  const binding = attachTrackerWindow('2026-12-16T10:00:00.000Z');
  binding.windowHours = '24-31h';
  assert.equal(isValidTrackerBinding(binding), false);
});
