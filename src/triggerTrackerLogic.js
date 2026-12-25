export function calculateSpeedGap(actualAt, targetAt) {
  const actual = Date.parse(actualAt);
  const target = Date.parse(targetAt);
  if (!Number.isFinite(actual) || !Number.isFinite(target)) return null;
  return actual - target;
}
export function canAdvanceStep3(step2Output) {
  return typeof step2Output === 'string' && step2Output.trim().length > 0;
}
export function shouldRunThirtyMinuteCheck(now, lastCheckAt) {
  return Number.isFinite(now) && Number.isFinite(lastCheckAt) && now - lastCheckAt >= 30 * 60 * 1000;
}
export function nextTriggerDeadline(fromMs, intervalMinutes) {
  if (!Number.isFinite(fromMs) || ![5, 15, 30].includes(intervalMinutes)) throw new Error('Invalid trigger interval');
  return fromMs + intervalMinutes * 60 * 1000;
}

export function accumulateElapsedMs(previousElapsed, startedAt, stoppedAt) {
  const previous = Number.isFinite(previousElapsed) && previousElapsed >= 0 ? previousElapsed : 0;
  const start = Date.parse(startedAt);
  if (!Number.isFinite(start) || !Number.isFinite(stoppedAt)) return previous;
  return previous + Math.max(0, stoppedAt - start);
}

export function createStartGenerationGuard() {
  let generation = 0;
  return {
    begin() {
      generation += 1;
      return generation;
    },
    invalidate() {
      generation += 1;
      return generation;
    },
    isCurrent(token) {
      return token === generation;
    }
  };
}
