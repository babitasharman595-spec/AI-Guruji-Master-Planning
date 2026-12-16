export function calculateSpeedGap(actualAt, targetAt) {
  return Date.parse(actualAt) - Date.parse(targetAt);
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
export function missedTriggerCount(gapMs, intervalMinutes) {
  if (!Number.isFinite(gapMs) || gapMs <= 0 || !Number.isFinite(intervalMinutes) || intervalMinutes <= 0) return 0;
  return Math.floor(gapMs / (intervalMinutes * 60 * 1000));
}
