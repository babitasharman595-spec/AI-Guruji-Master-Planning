export const TRACKER_REMINDER_INTERVAL_MS = 15 * 60 * 1000;
export const TRACKER_REMINDER_COUNT = 120;
export const TRACKER_NOTIFICATION_ID_START = 73000;

export function buildTrackerReminderNotifications({ ticketId, firstAt, count = TRACKER_REMINDER_COUNT }) {
  const first = Date.parse(firstAt);
  if (!Number.isFinite(first)) throw new TypeError('Invalid first reminder timestamp');
  if (!Number.isInteger(count) || count < 1 || count > TRACKER_REMINDER_COUNT) {
    throw new RangeError('Reminder count must be between 1 and 120');
  }
  const safeTicketId = String(ticketId || 'TICKET').slice(0, 80);
  return Array.from({ length: count }, (_, index) => {
    const at = first + index * TRACKER_REMINDER_INTERVAL_MS;
    return {
      id: TRACKER_NOTIFICATION_ID_START + index,
      title: 'AI Guruji · Tracker और Ticket',
      body: '15-मिनट रिमाइंडर · Ticket ' + safeTicketId + ' · ' + new Date(at).toLocaleTimeString('en-IN'),
      schedule: { at: new Date(at), allowWhileIdle: true },
      extra: { ticketId: safeTicketId, reminderNumber: index + 1 }
    };
  });
}

export const TRACKER_NOTIFICATION_IDS = Array.from(
  { length: TRACKER_REMINDER_COUNT },
  (_, index) => TRACKER_NOTIFICATION_ID_START + index
);
