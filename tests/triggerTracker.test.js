import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSpeedGap, canAdvanceStep3, shouldRunThirtyMinuteCheck, nextTriggerDeadline, missedTriggerCount } from '../src/triggerTrackerLogic.js';

test('5/15/30 minute trigger deadlines are exact', () => {
  assert.equal(nextTriggerDeadline(1000, 5), 301000);
  assert.equal(nextTriggerDeadline(1000, 15), 901000);
  assert.equal(nextTriggerDeadline(1000, 30), 1801000);
});
test('unsupported trigger intervals are rejected', () => {
  assert.throws(() => nextTriggerDeadline(1000, 10));
});
test('Speed-Gap is actual trigger minus target time', () => {
  assert.equal(calculateSpeedGap('2026-12-14T10:05:00Z', '2026-12-14T10:00:00Z'), 300000);
  assert.equal(calculateSpeedGap('2026-12-14T09:59:00Z', '2026-12-14T10:00:00Z'), -60000);
});
test('Step 3 cannot advance when Step 2 output is empty', () => {
  assert.equal(canAdvanceStep3(''), false);
  assert.equal(canAdvanceStep3('   '), false);
  assert.equal(canAdvanceStep3('verified output'), true);
});
test('30-minute check only becomes due at or after 30 minutes', () => {
  assert.equal(shouldRunThirtyMinuteCheck(1000 + 1799999, 1000), false);
  assert.equal(shouldRunThirtyMinuteCheck(1000 + 1800000, 1000), true);
});
test('missed triggers are counted only for late AUTO triggers', () => {
  assert.equal(missedTriggerCount(0, 5), 0);
  assert.equal(missedTriggerCount(-1000, 5), 0);
  assert.equal(missedTriggerCount(299999, 5), 0);
  assert.equal(missedTriggerCount(300000, 5), 1);
  assert.equal(missedTriggerCount(13 * 3600 * 1000 + 6 * 60 * 1000, 5), 157);
  assert.equal(missedTriggerCount(NaN, 5), 0);
});
