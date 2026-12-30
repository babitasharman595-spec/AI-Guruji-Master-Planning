/**
 * WinGo timing monitor (not an outcome predictor).
 * It validates provider-supplied period/result synchronization only.
 * No API endpoint, period-ID format, or future outcome is fabricated.
 */
export const SUPPORTED_INTERVALS = Object.freeze([30, 60]);

export function validateFeedSnapshot({
  intervalSeconds,
  nowMs,
  currentPeriod,
  latestResult,
  isImmediatelyPreviousPeriod,
  toleranceMs = 1500,
  maxResultAgeMs = 180000
}) {
  const blockers = [];
  if (!SUPPORTED_INTERVALS.includes(intervalSeconds)) blockers.push("UNSUPPORTED_INTERVAL");
  if (!Number.isFinite(nowMs)) blockers.push("INVALID_CLOCK");
  if (!currentPeriod?.periodId || !Number.isFinite(currentPeriod?.startsAtMs)) blockers.push("CURRENT_PERIOD_MISSING");
  if (!latestResult?.periodId || !Number.isFinite(latestResult?.receivedAtMs)) blockers.push("LATEST_RESULT_MISSING");
  if (typeof isImmediatelyPreviousPeriod !== "function") blockers.push("PROVIDER_PERIOD_ORDER_CHECK_MISSING");

  if (blockers.length) return { status: "BLOCKED", intervalSeconds, blockers };

  const periodMs = intervalSeconds * 1000;
  const boundaryDeltaMs = Math.abs((nowMs % periodMs));
  const alignedStart = currentPeriod.startsAtMs % periodMs === 0;
  if (!alignedStart) blockers.push("PERIOD_START_NOT_ALIGNED");
  if (boundaryDeltaMs > toleranceMs && boundaryDeltaMs < periodMs - toleranceMs) {
    blockers.push("OUTSIDE_PERIOD_BOUNDARY_WINDOW");
  }
  if (latestResult.periodId === currentPeriod.periodId) blockers.push("RESULT_PERIOD_EQUALS_CURRENT_PERIOD");
  if (nowMs - latestResult.receivedAtMs > maxResultAgeMs) blockers.push("RESULT_STALE");
  if (latestResult.receivedAtMs > nowMs + toleranceMs) blockers.push("RESULT_FROM_FUTURE");
  if (!isImmediatelyPreviousPeriod(latestResult.periodId, currentPeriod.periodId)) {
    blockers.push("RESULT_NOT_CONFIRMED_AS_PREVIOUS_PERIOD");
  }

  return {
    status: blockers.length ? "BLOCKED" : "SYNCED",
    intervalSeconds,
    currentPeriodId: currentPeriod.periodId,
    resultPeriodId: latestResult.periodId,
    checkedAtMs: nowMs,
    blockers
  };
}

export function createIntervalMonitors(providerAdapter) {
  if (!providerAdapter || typeof providerAdapter.readSnapshot !== "function" ||
      typeof providerAdapter.isImmediatelyPreviousPeriod !== "function") {
    throw new TypeError("A verified provider adapter is required");
  }
  return Object.fromEntries(SUPPORTED_INTERVALS.map(intervalSeconds => [
    intervalSeconds,
    async (nowMs = Date.now()) => {
      const snapshot = await providerAdapter.readSnapshot(intervalSeconds);
      return validateFeedSnapshot({
        ...snapshot,
        intervalSeconds,
        nowMs,
        isImmediatelyPreviousPeriod: providerAdapter.isImmediatelyPreviousPeriod
      });
    }
  ]));
}
