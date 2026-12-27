import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TRACKER_REMINDER_INTERVAL_MS,
  TRACKER_REMINDER_COUNT,
  TRACKER_NOTIFICATION_IDS,
  buildTrackerReminderNotifications
} from './trackerNotifications.js';

test('creates 120 scheduled tracker and ticket alerts over 30 hours', () => {
  const firstAt = '2026-12-16T12:00:00.000Z';
  const alerts = buildTrackerReminderNotifications({ ticketId: 'TKT-001', firstAt });
  assert.equal(alerts.length, TRACKER_REMINDER_COUNT);
  assert.equal(alerts[0].id, TRACKER_NOTIFICATION_IDS[0]);
  assert.equal(alerts[0].extra.ticketId, 'TKT-001');
  assert.equal(alerts[1].schedule.at.getTime() - alerts[0].schedule.at.getTime(), TRACKER_REMINDER_INTERVAL_MS);
  assert.equal(alerts.at(-1).schedule.at.getTime() - alerts[0].schedule.at.getTime(), 119 * TRACKER_REMINDER_INTERVAL_MS);
});

test('rejects invalid reminder timestamp and count', () => {
  assert.throws(() => buildTrackerReminderNotifications({ ticketId: 'TKT-001', firstAt: 'bad-date' }), TypeError);
  assert.throws(() => buildTrackerReminderNotifications({ ticketId: 'TKT-001', firstAt: '2026-12-16T12:00:00Z', count: 121 }), RangeError);
});
