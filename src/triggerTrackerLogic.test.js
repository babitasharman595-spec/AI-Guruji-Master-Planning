import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSpeedGap, canAdvanceStep3, canCompleteStep3, isValidStep3Evidence, shouldRunThirtyMinuteCheck, nextTriggerDeadline } from './triggerTrackerLogic.js';

test('Speed-Gap is actual trigger time minus target time', () => {
  assert.equal(calculateSpeedGap('2026-12-16T10:05:10.000Z', '2026-12-16T10:05:00.000Z'), 10000);
  assert.equal(calculateSpeedGap('2026-12-16T10:04:50.000Z', '2026-12-16T10:05:00.000Z'), -10000);
});

test('invalid timer timestamps do not produce NaN Speed-Gap', () => {
  assert.equal(calculateSpeedGap('not-a-time', '2026-12-16T10:05:00.000Z'), null);
});

test('Step-2 planning output allows Step-3 to start, not complete', () => {
  assert.equal(canAdvanceStep3('  '), false);
  assert.equal(canAdvanceStep3('accepted planning output'), true);
  assert.equal(canCompleteStep3('accepted planning output', null), false);
});

test('Step-3 completion requires PASS, a test name, an HTTPS evidence reference, and timestamp', () => {
  const valid = { result: 'PASS', testName: 'Android smoke test', reference: 'https://github.com/example/repo/actions/runs/123', recordedAt: '2026-12-16T10:00:00.000Z' };
  assert.equal(isValidStep3Evidence(valid), true);
  assert.equal(canCompleteStep3('accepted planning output', valid), true);
  assert.equal(canCompleteStep3('', valid), false);
});

test('Step-3 evidence rejects missing fields, failed tests, non-HTTPS links, and invalid timestamps', () => {
  const base = { result: 'PASS', testName: 'Web regression test', reference: 'https://github.com/example/repo/actions/runs/123', recordedAt: '2026-12-16T10:00:00.000Z' };
  assert.equal(isValidStep3Evidence(null), false);
  assert.equal(isValidStep3Evidence({ ...base, result: 'FAIL' }), false);
  assert.equal(isValidStep3Evidence({ ...base, reference: 'http://example.com/proof' }), false);
  assert.equal(isValidStep3Evidence({ ...base, recordedAt: 'not-a-date' }), false);
  assert.equal(isValidStep3Evidence({ ...base, testName: '  ' }), false);
});

test('30-minute safety check respects exact threshold', () => {
  assert.equal(shouldRunThirtyMinuteCheck(1800000, 0), true);
  assert.equal(shouldRunThirtyMinuteCheck(1799999, 0), false);
});

test('timer deadline uses the selected supported interval', () => {
  assert.equal(nextTriggerDeadline(1000, 5), 301000);
  assert.throws(() => nextTriggerDeadline(1000, 7), /Invalid trigger interval/);
});
