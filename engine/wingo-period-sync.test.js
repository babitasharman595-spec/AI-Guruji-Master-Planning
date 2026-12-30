import test from "node:test";
import assert from "node:assert/strict";
import { validateFeedSnapshot, createIntervalMonitors } from "./wingo-period-sync.js";

const base = {
  intervalSeconds: 30,
  nowMs: 30000,
  currentPeriod: { periodId: "P2", startsAtMs: 30000 },
  latestResult: { periodId: "P1", receivedAtMs: 29900 },
  isImmediatelyPreviousPeriod: (result, current) => result === "P1" && current === "P2"
};

test("30-second feed is synchronized only when provider confirms adjacent periods", () => {
  assert.equal(validateFeedSnapshot(base).status, "SYNCED");
});

test("1-minute interval is independently validated", () => {
  const result = validateFeedSnapshot({
    ...base,
    intervalSeconds: 60,
    nowMs: 60000,
    currentPeriod: { periodId: "M2", startsAtMs: 60000 },
    latestResult: { periodId: "M1", receivedAtMs: 59900 },
    isImmediatelyPreviousPeriod: (a, b) => a === "M1" && b === "M2"
  });
  assert.equal(result.status, "SYNCED");
});

test("missing provider ordering check blocks synchronization", () => {
  const { isImmediatelyPreviousPeriod, ...input } = base;
  const result = validateFeedSnapshot(input);
  assert.equal(result.status, "BLOCKED");
  assert.ok(result.blockers.includes("PROVIDER_PERIOD_ORDER_CHECK_MISSING"));
});

test("stale result is blocked", () => {
  const result = validateFeedSnapshot({
    ...base,
    latestResult: { periodId: "P1", receivedAtMs: 1 },
    maxResultAgeMs: 1000
  });
  assert.ok(result.blockers.includes("RESULT_STALE"));
});

test("monitor factory requires a verified provider adapter", () => {
  assert.throws(() => createIntervalMonitors({}), /verified provider adapter/);
});
