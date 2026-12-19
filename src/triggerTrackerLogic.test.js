import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSpeedGap, canAdvanceStep3, shouldRunThirtyMinuteCheck, nextTriggerDeadline, accumulateElapsedMs } from './triggerTrackerLogic.js';

test('Speed-Gap is actual trigger time minus target time', () => {
  assert.equal(calculateSpeedGap('2026-12-16T10:05:10.000Z', '2026-12-16T10:05:00.000Z'), 10000);
  assert.equal(calculateSpeedGap('2026-12-16T10:04:50.000Z', '2026-12-16T10:05:00.000Z'), -10000);
});

test('invalid timer timestamps do not produce NaN Speed-Gap', () => {
  assert.equal(calculateSpeedGap('not-a-time', '2026-12-16T10:05:00.000Z'), null);
});

test('Step-3 stays blocked for empty Step-2 and opens only for non-empty output', () => {
  assert.equal(canAdvanceStep3('  '), false);
  assert.equal(canAdvanceStep3('verified planning output'), true);
});

test('30-minute safety check respects exact threshold', () => {
  assert.equal(shouldRunThirtyMinuteCheck(1800000, 0), true);
  assert.equal(shouldRunThirtyMinuteCheck(1799999, 0), false);
});

test('timer deadline uses the selected supported interval', () => {
  assert.equal(nextTriggerDeadline(1000, 5), 301000);
  assert.throws(() => nextTriggerDeadline(1000, 7), /Invalid trigger interval/);
});

test('stopping and resuming preserves previously accumulated elapsed time', () => {
  const afterFirstRun = accumulateElapsedMs(0, '2026-12-16T10:00:00.000Z', Date.parse('2026-12-16T10:04:00.000Z'));
  const afterSecondRun = accumulateElapsedMs(afterFirstRun, '2026-12-16T10:10:00.000Z', Date.parse('2026-12-16T10:13:00.000Z'));
  assert.equal(afterFirstRun, 4 * 60 * 1000);
  assert.equal(afterSecondRun, 7 * 60 * 1000);
});

test('invalid resume timestamps do not corrupt accumulated elapsed time', () => {
  assert.equal(accumulateElapsedMs(1200, 'invalid', 5000), 1200);
});
