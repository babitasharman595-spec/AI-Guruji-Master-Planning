export function calculateSpeedGap(actualAt, targetAt) {
  const actual = Date.parse(actualAt);
  const target = Date.parse(targetAt);
  if (!Number.isFinite(actual) || !Number.isFinite(target)) return null;
  return actual - target;
}

// Step-2 planning output makes Step-3 eligible to start; it is not completion evidence.
export function canAdvanceStep3(step2Output) {
  return typeof step2Output === 'string' && step2Output.trim().length > 0;
}

export function isValidStep3Evidence(evidence) {
  if (!evidence || typeof evidence !== 'object') return false;
  const testName = typeof evidence.testName === 'string' ? evidence.testName.trim() : '';
  const reference = typeof evidence.reference === 'string' ? evidence.reference.trim() : '';
  const recordedAt = typeof evidence.recordedAt === 'string' ? Date.parse(evidence.recordedAt) : NaN;
  let url;
  try { url = new URL(reference); } catch { return false; }
  return evidence.result === 'PASS' &&
    testName.length >= 3 &&
    url.protocol === 'https:' &&
    Number.isFinite(recordedAt);
}

export function canCompleteStep3(step2Output, evidence) {
  return canAdvanceStep3(step2Output) && isValidStep3Evidence(evidence);
}

export function shouldRunThirtyMinuteCheck(now, lastCheckAt) {
  return Number.isFinite(now) && Number.isFinite(lastCheckAt) && now - lastCheckAt >= 30 * 60 * 1000;
}

export function nextTriggerDeadline(fromMs, intervalMinutes) {
  if (!Number.isFinite(fromMs) || ![5, 15, 30].includes(intervalMinutes)) throw new Error('Invalid trigger interval');
  return fromMs + intervalMinutes * 60 * 1000;
}
