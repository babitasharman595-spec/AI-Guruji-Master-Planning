export const MASTER_TRACKER_BOUND_IDS = Object.freeze({
  trackerName: 'AI GURUJI — मास्टर काम और समय ट्रैकर',
  masterTicketId: '3f9f8108-e8b',
  page4TicketId: 't-v1',
  elapsedReported: '31:00:22',
  page4ElapsedReported: '28:25:38',
  lastCheckReported: '16/12/26, 4:24 pm'
});

export const TRACKER_WINDOW_HOURS_MIN = 24;
export const TRACKER_WINDOW_HOURS_MAX = 30;

export function createTrackerEntryId(ticketRef = MASTER_TRACKER_BOUND_IDS.masterTicketId) {
  const cleanRef = String(ticketRef || MASTER_TRACKER_BOUND_IDS.masterTicketId)
    .replace(/[^a-zA-Z0-9_-]/g, '');
  const randomId = globalThis.crypto?.randomUUID?.()
    || Math.random().toString(36).slice(2, 10);
  return `TRK_${cleanRef}_${Date.now()}_${randomId}`;
}

export function attachTrackerWindow(startedAtIso = new Date().toISOString()) {
  const startMs = Date.parse(startedAtIso);
  if (!Number.isFinite(startMs)) {
    throw new TypeError('Invalid tracker window start timestamp');
  }
  return {
    trackerName: MASTER_TRACKER_BOUND_IDS.trackerName,
    masterTicketId: MASTER_TRACKER_BOUND_IDS.masterTicketId,
    page4TicketId: MASTER_TRACKER_BOUND_IDS.page4TicketId,
    entryId: createTrackerEntryId(MASTER_TRACKER_BOUND_IDS.masterTicketId),
    windowHours: `${TRACKER_WINDOW_HOURS_MIN}-${TRACKER_WINDOW_HOURS_MAX}h`,
    windowStart: new Date(startMs).toISOString(),
    window24hEnd: new Date(startMs + TRACKER_WINDOW_HOURS_MIN * 3600000).toISOString(),
    window30hEnd: new Date(startMs + TRACKER_WINDOW_HOURS_MAX * 3600000).toISOString(),
    referenceSnapshot: {
      masterElapsed: MASTER_TRACKER_BOUND_IDS.elapsedReported,
      page4Elapsed: MASTER_TRACKER_BOUND_IDS.page4ElapsedReported,
      lastCheck: MASTER_TRACKER_BOUND_IDS.lastCheckReported
    }
  };
}

export function isValidTrackerBinding(value) {
  if (!value ||
      value.masterTicketId !== MASTER_TRACKER_BOUND_IDS.masterTicketId ||
      value.page4TicketId !== MASTER_TRACKER_BOUND_IDS.page4TicketId ||
      typeof value.entryId !== 'string' ||
      !value.entryId.startsWith('TRK_') ||
      value.windowHours !== TRACKER_WINDOW_HOURS_MIN + '-' + TRACKER_WINDOW_HOURS_MAX + 'h') {
    return false;
  }

  const start = Date.parse(value.windowStart);
  const minimumEnd = Date.parse(value.window24hEnd);
  const maximumEnd = Date.parse(value.window30hEnd);
  return Number.isFinite(start) &&
    Number.isFinite(minimumEnd) &&
    Number.isFinite(maximumEnd) &&
    minimumEnd - start === TRACKER_WINDOW_HOURS_MIN * 3600000 &&
    maximumEnd - start === TRACKER_WINDOW_HOURS_MAX * 3600000;
}

export function getTrackerWindowStatus(binding, now = Date.now()) {
  if (!isValidTrackerBinding(binding) || !Number.isFinite(now)) return 'NOT VERIFIED';
  const start = Date.parse(binding.windowStart);
  const minimumEnd = Date.parse(binding.window24hEnd);
  const maximumEnd = Date.parse(binding.window30hEnd);
  if (now < start) return 'NOT STARTED';
  if (now < minimumEnd) return 'MINIMUM WINDOW RUNNING';
  if (now < maximumEnd) return '24H MINIMUM REACHED';
  return '30H LIMIT REACHED';
}
