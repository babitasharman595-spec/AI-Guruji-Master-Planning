import { useEffect, useMemo, useRef, useState } from 'react';
import { safeStorage } from './storage';
import { calculateSpeedGap, canAdvanceStep3, shouldRunThirtyMinuteCheck, accumulateElapsedMs, createStartGenerationGuard } from './triggerTrackerLogic';
import { VERIFIED_STEP2_OUTPUT } from './verifiedStep2Output';
import { attachTrackerWindow, isValidTrackerBinding, getTrackerWindowStatus } from './masterTrackerIdBinder';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { buildTrackerReminderNotifications, TRACKER_NOTIFICATION_IDS, TRACKER_REMINDER_COUNT } from './trackerNotifications';

const KEY = 'ai-guruji-trigger-ticket-v1';
const INTERVALS = [5, 15, 30];
const iso = () => new Date().toISOString();
const makeTicketId = () => 'TKT-' + new Date().toISOString().slice(0,10).replaceAll('-', '') + '-' + Math.random().toString(36).slice(2,7).toUpperCase();
const initial = {
  ticketId: makeTicketId(),
  trackerBinding: attachTrackerWindow(),
  intervalMinutes: 30, mode: 'MANUAL', running: false, startedAt: null,
  nextTriggerAt: null, nextReminderAt: null, lastReminderAt: null, lastCheckAt: null, lastTriggerAt: null,
  ticketStatus: 'OPEN', step2Output: '', step3Status: 'BLOCKED',
  receiptStatus: 'IN PROGRESS', elapsedMs: 0, events: [{ at: iso(), text: 'PAGE-3 Trigger Timer और PAGE-4 Ticket Tracker प्रारंभ।' }]
};
const valid = v => Boolean(v && INTERVALS.includes(v.intervalMinutes) &&
  ['MANUAL','AUTO'].includes(v.mode) && typeof v.running === 'boolean' &&
  ['OPEN','IN PROGRESS','BLOCKED','COMPLETE','ERROR'].includes(v.ticketStatus) &&
  typeof v.step2Output === 'string' && Array.isArray(v.events) &&
  (v.elapsedMs === undefined || (Number.isFinite(v.elapsedMs) && v.elapsedMs >= 0)) &&
  [v.startedAt, v.nextTriggerAt, v.nextReminderAt, v.lastReminderAt, v.lastCheckAt, v.lastTriggerAt, v.lastTargetAt].every(x => x == null || (typeof x === 'string' && Number.isFinite(Date.parse(x)))));
const load = () => {
  const value = safeStorage.readJSON(KEY, initial, valid).value;
  // Never manufacture a fresh 24–30h window when a saved binding is invalid.
  // Keep the tracker visibly unverified until the original binding is repaired.
  const trackerBinding = isValidTrackerBinding(value.trackerBinding) ? value.trackerBinding : null;
  return { ...value, trackerBinding, ticketId: value.ticketId || makeTicketId(), receiptStatus: value.receiptStatus || 'IN PROGRESS' };
};
const stamp = value => value ? new Date(value).toLocaleString('hi-IN', { dateStyle:'short', timeStyle:'short' }) : 'अभी नहीं';
const duration = ms => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(s/3600), Math.floor((s%3600)/60), s%60].map(n=>String(n).padStart(2,'0')).join(':');
};
export default function TriggerTicketTracker() {
  const [data, setData] = useState(load);
  const [now, setNow] = useState(Date.now());
  const receipt = data.receiptStatus || 'IN PROGRESS';
  const setReceipt = status => setData(prev => ({ ...prev, receiptStatus: status }));
  const [error, setError] = useState('');
  const [notificationState, setNotificationState] = useState('अलर्ट अनुमति जाँचें');
  const [copyState, setCopyState] = useState('');
  const startGeneration = useRef(null);
  if (startGeneration.current === null) startGeneration.current = createStartGenerationGuard();
  const copyTrackerId = async (label, value) => {
    try {
      await navigator.clipboard.writeText(String(value));
      setCopyState(label + ' कॉपी हो गई');
    } catch {
      setCopyState('कॉपी अनुमति उपलब्ध नहीं; ID को दबाकर चुनें।');
    }
  };
  useEffect(() => { const id = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(id); }, []);
  useEffect(() => {
    const result = safeStorage.writeJSON(KEY, data);
    if (!result.ok) {
      setError(result.error || 'रिकॉर्ड सेव नहीं हुआ');
      setReceipt('ERROR');
    } else if (result.mode === 'MEMORY' || result.warning) {
      // Do not present volatile in-memory state as durable device storage.
      setError(result.warning || 'डिवाइस में स्थायी सेव उपलब्ध नहीं; रिकॉर्ड ऐप बंद होने पर मिट सकता है।');
    } else {
      setError('');
    }
  }, [data]);
  const elapsed = (Number.isFinite(data.elapsedMs) ? data.elapsedMs : 0) + (data.running && data.startedAt ? Math.max(0, now - Date.parse(data.startedAt)) : 0);
  const remaining = data.nextTriggerAt ? Math.max(0, Date.parse(data.nextTriggerAt) - now) : 0;
  const reminderRemaining = data.nextReminderAt ? Math.max(0, Date.parse(data.nextReminderAt) - now) : 0;
  const speedGap = data.lastTriggerAt && data.lastTargetAt ? calculateSpeedGap(data.lastTriggerAt, data.lastTargetAt) : null;
  const binderStatus = isValidTrackerBinding(data.trackerBinding) ? 'COMPLETE' : 'BLOCKED';
  const windowStatus = getTrackerWindowStatus(data.trackerBinding, now);
  const log = (text, patch = {}) => setData(prev => ({ ...prev, ...patch, events: [...prev.events, { at: iso(), text }] }));
  const start = async () => {
    const generation = startGeneration.current.begin();
    const at = Date.now();
    const firstReminderAt = new Date(at + 15 * 60000).toISOString();
    log('ट्रिगर टाइमर शुरू: ' + data.intervalMinutes + ' मिनट। मोड: ' + data.mode, {
      running: true, elapsedMs: Number.isFinite(data.elapsedMs) ? data.elapsedMs : 0, startedAt: new Date(at).toISOString(),
      nextTriggerAt: new Date(at + data.intervalMinutes * 60000).toISOString(),
      nextReminderAt: firstReminderAt,
      ticketStatus: 'IN PROGRESS'
    });
    setReceipt('IN PROGRESS');
    if (!Capacitor.isNativePlatform()) {
      setNotificationState('मोबाइल ऐप में अलर्ट अनुमति सक्रिय करें');
      return;
    }
    try {
      let permission = await LocalNotifications.checkPermissions();
      if (permission.display !== 'granted') permission = await LocalNotifications.requestPermissions();
      if (!startGeneration.current.isCurrent(generation)) return;
      if (permission.display !== 'granted') {
        setNotificationState('अलर्ट अनुमति आवश्यक');
        return;
      }
      let exactPermission = await LocalNotifications.checkExactNotificationSetting();
      if (exactPermission.exact_alarm !== 'granted') {
        await LocalNotifications.changeExactNotificationSetting();
        if (!startGeneration.current.isCurrent(generation)) return;
        // Re-read Android's setting after the settings screen returns; do not
        // assume the user granted exact alarms merely because the screen opened.
        exactPermission = await LocalNotifications.checkExactNotificationSetting();
      }
      if (!startGeneration.current.isCurrent(generation)) return;
      await LocalNotifications.cancel({ notifications: TRACKER_NOTIFICATION_IDS.map(id => ({ id })) });
      await LocalNotifications.schedule({
        notifications: buildTrackerReminderNotifications({
          ticketId: data.ticketId,
          firstAt: firstReminderAt,
          count: TRACKER_REMINDER_COUNT
        })
      });
      // Stop may be pressed while the native scheduling call is still pending.
      // Re-cancel after it resolves so an old Start cannot resurrect reminders.
      if (!startGeneration.current.isCurrent(generation)) {
        await LocalNotifications.cancel({ notifications: TRACKER_NOTIFICATION_IDS.map(id => ({ id })) });
        return;
      }
      setNotificationState(exactPermission.exact_alarm === 'granted' ? '120 समय-निर्धारित अलर्ट · हर 15 मिनट · 30 घंटे' : '120 अलर्ट शेड्यूल · Android सटीक समय अनुमति दें');
      log('Tracker और Ticket के 120 मोबाइल अलर्ट शेड्यूल किए गए।', {});
    } catch (notificationError) {
      setNotificationState('अलर्ट सेटअप जाँचें');
      setError(notificationError?.message || 'मोबाइल अलर्ट सेट नहीं हो सका।');
    }
  };
  const stop = () => {
    // Invalidate any Start still waiting on Android permission/settings/scheduling.
    startGeneration.current.invalidate();
    const stoppedAt = Date.now();
    const elapsedMs = accumulateElapsedMs(data.elapsedMs, data.startedAt, stoppedAt);
    log('ट्रिगर टाइमर रोका। समय और रिमाइंडर रिकॉर्ड सुरक्षित किया गया।', { running:false, elapsedMs, startedAt:null, nextTriggerAt:null, nextReminderAt:null });
    if (Capacitor.isNativePlatform()) {
      LocalNotifications.cancel({ notifications: TRACKER_NOTIFICATION_IDS.map(id => ({ id })) }).catch(() => {});
      setNotificationState('अलर्ट रोक दिए गए');
    }
  };
  const trigger = (automatic = false) => {
    const at = Date.now();
    const target = data.nextTriggerAt ? Date.parse(data.nextTriggerAt) : (data.startedAt ? Date.parse(data.startedAt) + data.intervalMinutes * 60000 : at);
    const gap = at - target;
    log((automatic ? 'AUTO' : 'MANUAL') + ' TRIGGER दर्ज। Speed-Gap: ' + (gap >= 0 ? '+' : '') + Math.round(gap/1000) + ' सेकंड।', {
      lastTriggerAt: new Date(at).toISOString(), lastTargetAt: new Date(target).toISOString(),
      nextTriggerAt: data.running && data.mode === 'AUTO' ? new Date(at + data.intervalMinutes * 60000).toISOString() : data.nextTriggerAt
    });
  };
  useEffect(() => {
    if (!data.running || data.mode !== 'AUTO' || !data.nextTriggerAt || now < Date.parse(data.nextTriggerAt)) return;
    trigger(true);
  // trigger intentionally evaluates each one-second clock tick against the persisted deadline.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, data.running, data.mode, data.nextTriggerAt]);

  useEffect(() => {
    if (!data.running || !data.nextReminderAt || now < Date.parse(data.nextReminderAt)) return;
    const previousDeadline = Date.parse(data.nextReminderAt);
    const periodsLate = Math.max(0, Math.floor((now - previousDeadline) / (15 * 60000)));
    const nextDeadline = previousDeadline + (periodsLate + 1) * 15 * 60000;
    log('15-मिनट ट्रैकर रिमाइंडर दर्ज। अगला रिमाइंडर: ' + stamp(new Date(nextDeadline).toISOString()), {
      lastReminderAt: new Date(now).toISOString(),
      nextReminderAt: new Date(nextDeadline).toISOString()
    });
  // रिमाइंडर हर 15 मिनट पर ट्रैकर के अंदर रिकॉर्ड होता है।
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, data.running, data.nextReminderAt]);
  useEffect(() => {
    if (!data.running || !data.startedAt) return;
    const last = data.lastCheckAt ? Date.parse(data.lastCheckAt) : Date.parse(data.startedAt);
    if (!shouldRunThirtyMinuteCheck(now, last)) return;
    log('30-मिनट सुरक्षा जाँच पूरी। Step-2 output: ' + (data.step2Output.trim() ? 'मौजूद' : 'खाली') + '.', {
      lastCheckAt: new Date(now).toISOString(),
      ticketStatus: data.step2Output.trim() ? 'IN PROGRESS' : 'BLOCKED',
      step3Status: data.step2Output.trim() ? data.step3Status : 'BLOCKED'
    });
    if (!data.step2Output.trim()) setReceipt('BLOCKED');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, data.running, data.startedAt, data.lastCheckAt, data.step2Output]);
  const saveStep2 = value => {
    const ready = canAdvanceStep3(value);
    log(ready ? 'Step-2 output दर्ज; Step-3 आगे बढ़ सकता है।' : 'Step-2 output खाली; Step-3 BLOCKED रहेगा।', {
      step2Output:value, ticketStatus:ready ? 'IN PROGRESS' : 'BLOCKED',
      step3Status:ready ? 'NOT STARTED' : 'BLOCKED'
    });
    setReceipt(ready ? 'IN PROGRESS' : 'BLOCKED');
  };
  const completeStep3 = () => {
    if (!data.step2Output.trim()) { log('Step-3 रोक दिया गया: Step-2 output खाली है।', { ticketStatus:'BLOCKED', step3Status:'BLOCKED' }); setReceipt('BLOCKED'); return; }
    log('Step-3 COMPLETE दर्ज।', { ticketStatus:'COMPLETE', step3Status:'COMPLETE' });
    setReceipt('COMPLETE');
  };
  const events = useMemo(() => data.events.slice().reverse(), [data.events]);
  return <section className="panel-section trigger-ticket" aria-label="Trigger timer and ticket tracker">
    <div className="section-heading"><div><div className="section-kicker">PAGE 3 + PAGE 4</div><h2>Trigger Timer और Ticket Tracker</h2></div><span className={'demo-tag ' + (receipt === 'COMPLETE' ? 'receipt-good' : '')}>{receipt}</span></div>
    <div className="trigger-controls">
      <label>ट्रिगर अंतराल<select value={data.intervalMinutes} disabled={data.running} onChange={e=>setData(p=>({...p,intervalMinutes:Number(e.target.value)}))}>{INTERVALS.map(n=><option key={n} value={n}>{n} मिनट</option>)}</select></label>
      <label>ट्रिगर मोड<select value={data.mode} disabled={data.running} onChange={e=>setData(p=>({...p,mode:e.target.value}))}><option value="MANUAL">Manual Trigger</option><option value="AUTO">Auto Trigger</option></select></label>
    </div>
    <div className="trigger-metrics">
      <div><small>बीता समय</small><strong>{duration(elapsed)}</strong></div>
      <div><small>अगला ट्रिगर</small><strong>{data.running ? duration(remaining) : 'रुका'}</strong></div>
      <div><small>Speed-Gap</small><strong>{speedGap === null ? '—' : (speedGap >= 0 ? '+' : '') + duration(Math.abs(speedGap))}</strong></div>
      <div className="tracker-reminder-tag"><small>अगला 15-मिनट रिमाइंडर</small><strong>{data.running ? duration(reminderRemaining) : 'टाइमर शुरू होने पर'}</strong></div>
    </div>
    <p className="demo-note">Speed-Gap = वास्तविक ट्रिगर समय − चुने गए लक्ष्य समय। देर होने पर +, पहले होने पर −।</p>
    <div className="actions trigger-actions">
      {!data.running ? <button onClick={start}>टाइमर शुरू करें</button> : <button className="stop" onClick={stop}>टाइमर रोकें</button>}
      <button disabled={data.mode === 'AUTO' && data.running} onClick={()=>trigger(false)}>Manual Trigger दर्ज करें</button>
    </div>
    <div className="ticket-block">
      <h3>PAGE-4 · Ticket Tracker</h3>
      <div className="demo-note">
        <div><strong>Master Ticket ID:</strong> <code>{data.trackerBinding?.masterTicketId || 'NOT VERIFIED'}</code> <button type="button" disabled={!data.trackerBinding} onClick={() => copyTrackerId('Master Ticket ID', data.trackerBinding?.masterTicketId)}>कॉपी</button></div>
        <div><strong>Page-4 Ticket ID:</strong> <code>{data.trackerBinding?.page4TicketId || 'NOT VERIFIED'}</code> <button type="button" disabled={!data.trackerBinding} onClick={() => copyTrackerId('Page-4 Ticket ID', data.trackerBinding?.page4TicketId)}>कॉपी</button></div>
        <div><strong>Current Ticket ID:</strong> <code>{data.ticketId}</code> <button type="button" onClick={() => copyTrackerId('Current Ticket ID', data.ticketId)}>कॉपी</button></div>
        <div><strong>Tracker ID Binder:</strong> {binderStatus} · <strong>वास्तविक कार्य-प्रगति:</strong> अलग से सत्यापित होगी · <strong>Window:</strong> {windowStatus}</div>
        <div><strong>Tracker Entry:</strong> <code>{data.trackerBinding?.entryId || 'NOT VERIFIED'}</code> <button type="button" disabled={!data.trackerBinding} onClick={() => copyTrackerId('Tracker Entry ID', data.trackerBinding?.entryId)}>कॉपी</button></div>
        {copyState && <p role="status">{copyState}</p>}
        <strong>Tracking Window:</strong> {data.trackerBinding?.windowHours || 'NOT VERIFIED'}<br />
        <strong>24 घंटे का न्यूनतम समय:</strong> {stamp(data.trackerBinding?.window24hEnd)}<br />
        <strong>30 घंटे की अधिकतम सीमा:</strong> {stamp(data.trackerBinding?.window30hEnd)}<br />
        <strong>पुराना समय (reference only):</strong> Master {data.trackerBinding?.referenceSnapshot?.masterElapsed || 'NOT VERIFIED'} · Page-4 {data.trackerBinding?.referenceSnapshot?.page4Elapsed || 'NOT VERIFIED'}
      </div>
      <p>Ticket स्थिति: <b>{data.ticketStatus}</b> · Step-3: <b>{data.step3Status}</b></p>
      <label htmlFor="step2-output">Step-2 का परिणाम / Output</label>
      <textarea id="step2-output" rows="3" value={data.step2Output} onChange={e=>setData(p=>({...p,step2Output:e.target.value}))} onBlur={e=>saveStep2(e.target.value)} placeholder="Step-2 का वास्तविक परिणाम यहाँ लिखें" />
      {!data.step2Output.trim() && <button type="button" onClick={() => saveStep2(VERIFIED_STEP2_OUTPUT)}>सत्यापित Gemini Step-2 परिणाम भरें</button>}
      <button onClick={completeStep3} disabled={!canAdvanceStep3(data.step2Output) || data.step3Status === 'COMPLETE'}>Step-3 आगे बढ़ाएँ</button>
      {!canAdvanceStep3(data.step2Output) && <p className="save-error">Step-2 output खाली है — Step-3 BLOCKED रहेगा।</p>}
      <p className="demo-note">अगला 15-मिनट रिमाइंडर: {stamp(data.nextReminderAt)} · पिछला: {stamp(data.lastReminderAt)}</p>
      <p className="demo-note">मोबाइल अलर्ट: {notificationState}</p>
      <p className="demo-note">आखिरी 30-मिनट जाँच: {stamp(data.lastCheckAt)}</p>
    </div>
    {error && <p className="save-error" role="alert">{error}</p>}
    <details><summary>ट्रिगर और टिकट इतिहास ({events.length})</summary><ul>{events.map((e,i)=><li key={i}><time>{stamp(e.at)}</time>{e.text}</li>)}</ul></details>
  </section>;
}
