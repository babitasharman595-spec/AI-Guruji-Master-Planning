import { useEffect, useMemo, useState } from 'react';
import { safeStorage } from './storage';
import { calculateSpeedGap, canAdvanceStep3, canCompleteStep3, shouldRunThirtyMinuteCheck } from './triggerTrackerLogic';
import { VERIFIED_STEP2_OUTPUT } from './verifiedStep2Output';

const KEY = 'ai-guruji-trigger-ticket-v1';
const INTERVALS = [5, 15, 30];
const iso = () => new Date().toISOString();
const makeTicketId = () => 'TKT-' + new Date().toISOString().slice(0,10).replaceAll('-', '') + '-' + Math.random().toString(36).slice(2,7).toUpperCase();
const initial = {
  ticketId: makeTicketId(),
  intervalMinutes: 30, mode: 'MANUAL', running: false, startedAt: null,
  nextTriggerAt: null, lastCheckAt: null, lastTriggerAt: null,
  ticketStatus: 'OPEN', step2Output: '', step3Status: 'BLOCKED',
  step3Evidence: { testName: '', reference: '', result: 'PENDING', recordedAt: null },
  receiptStatus: 'IN PROGRESS', elapsedMs: 0, events: [{ at: iso(), text: 'PAGE-3 Trigger Timer और PAGE-4 Ticket Tracker प्रारंभ।' }]
};
const valid = v => Boolean(v && INTERVALS.includes(v.intervalMinutes) &&
  ['MANUAL','AUTO'].includes(v.mode) && typeof v.running === 'boolean' &&
  ['OPEN','IN PROGRESS','BLOCKED','COMPLETE','ERROR'].includes(v.ticketStatus) &&
  typeof v.step2Output === 'string' && Array.isArray(v.events) &&
  (v.elapsedMs === undefined || (Number.isFinite(v.elapsedMs) && v.elapsedMs >= 0)) &&
  [v.startedAt, v.nextTriggerAt, v.lastCheckAt, v.lastTriggerAt, v.lastTargetAt].every(x => x == null || (typeof x === 'string' && Number.isFinite(Date.parse(x)))));
const load = () => {
  const value = safeStorage.readJSON(KEY, initial, valid).value;
  return {
    ...value,
    ticketId: value.ticketId || makeTicketId(),
    receiptStatus: value.receiptStatus || 'IN PROGRESS',
    step3Evidence: value.step3Evidence || initial.step3Evidence
  };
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
  useEffect(() => { const id = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(id); }, []);
  useEffect(() => {
    const result = safeStorage.writeJSON(KEY, data);
    if (!result.ok) { setError(result.error || 'रिकॉर्ड सेव नहीं हुआ'); setReceipt('ERROR'); }
    else setError('');
  }, [data]);
  const elapsed = (Number.isFinite(data.elapsedMs) ? data.elapsedMs : 0) + (data.running && data.startedAt ? Math.max(0, now - Date.parse(data.startedAt)) : 0);
  const remaining = data.nextTriggerAt ? Math.max(0, Date.parse(data.nextTriggerAt) - now) : 0;
  const speedGap = data.lastTriggerAt && data.lastTargetAt ? calculateSpeedGap(data.lastTriggerAt, data.lastTargetAt) : null;
  const log = (text, patch = {}) => setData(prev => ({ ...prev, ...patch, events: [...prev.events, { at: iso(), text }] }));
  const start = () => {
    const at = Date.now();
    log('ट्रिगर टाइमर शुरू: ' + data.intervalMinutes + ' मिनट। मोड: ' + data.mode, {
      running: true, elapsedMs: 0, startedAt: new Date(at).toISOString(),
      nextTriggerAt: new Date(at + data.intervalMinutes * 60000).toISOString(),
      ticketStatus: 'IN PROGRESS'
    });
    setReceipt('IN PROGRESS');
  };
  const stop = () => {
    const stoppedAt = Date.now();
    const elapsedMs = (Number.isFinite(data.elapsedMs) ? data.elapsedMs : 0) + (data.startedAt ? Math.max(0, stoppedAt - Date.parse(data.startedAt)) : 0);
    log('ट्रिगर टाइमर मैन्युअली रोका। elapsed सुरक्षित किया गया।', { running:false, elapsedMs, startedAt:null, nextTriggerAt:null });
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
    log(ready ? 'Step-2 output दर्ज; Step-3 शुरू किया जा सकता है।' : 'Step-2 output खाली; Step-3 BLOCKED रहेगा।', {
      step2Output:value, ticketStatus:ready ? 'IN PROGRESS' : 'BLOCKED',
      step3Status:ready ? 'NOT STARTED' : 'BLOCKED'
    });
    setReceipt(ready ? 'IN PROGRESS' : 'BLOCKED');
  };
  const completeStep3 = () => {
    if (!canAdvanceStep3(data.step2Output)) {
      log('Step-3 शुरू नहीं हुआ: Step-2 output खाली है।', { ticketStatus:'BLOCKED', step3Status:'BLOCKED' });
      setReceipt('BLOCKED');
      return;
    }
    const evidence = { ...data.step3Evidence, recordedAt: iso() };
    if (!canCompleteStep3(data.step2Output, evidence)) {
      log('Step-3 COMPLETE नहीं हुआ: PASS परीक्षण, परीक्षण नाम और HTTPS प्रमाण लिंक जरूरी हैं।', { ticketStatus:'IN PROGRESS', step3Status:'IN PROGRESS' });
      setReceipt('IN PROGRESS');
      return;
    }
    log('Step-3 COMPLETE दर्ज; परीक्षण प्रमाण संदर्भ सुरक्षित।', {
      step3Evidence: evidence, ticketStatus:'COMPLETE', step3Status:'COMPLETE'
    });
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
    </div>
    <p className="demo-note">Speed-Gap = वास्तविक ट्रिगर समय − चुने गए लक्ष्य समय। देर होने पर +, पहले होने पर −।</p>
    <div className="actions trigger-actions">
      {!data.running ? <button onClick={start}>टाइमर शुरू करें</button> : <button className="stop" onClick={stop}>टाइमर रोकें</button>}
      <button disabled={data.mode === 'AUTO' && data.running} onClick={()=>trigger(false)}>Manual Trigger दर्ज करें</button>
    </div>
    <div className="ticket-block">
      <h3>PAGE-4 · Ticket #{data.ticketId}</h3>
      <p>Ticket स्थिति: <b>{data.ticketStatus}</b> · Step-3: <b>{data.step3Status}</b></p>
      <label htmlFor="step2-output">Step-2 का परिणाम / Output</label>
      <textarea id="step2-output" rows="3" value={data.step2Output} onChange={e=>setData(p=>({...p,step2Output:e.target.value}))} onBlur={e=>saveStep2(e.target.value)} placeholder="Step-2 का वास्तविक परिणाम यहाँ लिखें" />
      {!data.step2Output.trim() && <button type="button" onClick={() => saveStep2(VERIFIED_STEP2_OUTPUT)}>स्वीकृत Step-2 योजना भरें</button>}
      <div className="step3-evidence">
        <h4>Step-3 परीक्षण प्रमाण</h4>
        <label htmlFor="step3-test-name">परीक्षण का नाम</label>
        <input id="step3-test-name" value={data.step3Evidence?.testName || ''} onChange={e=>setData(p=>({...p,step3Evidence:{...p.step3Evidence,testName:e.target.value,recordedAt:null}}))} placeholder="उदाहरण: Web regression test" />
        <label htmlFor="step3-evidence-url">परीक्षण रिपोर्ट का HTTPS लिंक</label>
        <input id="step3-evidence-url" type="url" value={data.step3Evidence?.reference || ''} onChange={e=>setData(p=>({...p,step3Evidence:{...p.step3Evidence,reference:e.target.value,result:'PENDING',recordedAt:null}}))} placeholder="https://github.com/.../actions/runs/..." />
        <label htmlFor="step3-test-result">परीक्षण का परिणाम</label>
        <select id="step3-test-result" value={data.step3Evidence?.result || 'PENDING'} onChange={e=>setData(p=>({...p,step3Evidence:{...p.step3Evidence,result:e.target.value,recordedAt:null}}))}>
          <option value="PENDING">अभी परीक्षण नहीं हुआ</option><option value="PASS">PASS</option><option value="FAIL">FAIL</option>
        </select>
        <button type="button" onClick={completeStep3} disabled={!canCompleteStep3(data.step2Output, {...data.step3Evidence,recordedAt:iso()}) || data.step3Status === 'COMPLETE'}>प्रमाण दर्ज करें और Step-3 पूरा करें</button>
        <p className="demo-note">नोट: यह लिंक और परिणाम रिकॉर्ड करता है; लिंक की वास्तविक सामग्री की स्वतंत्र जाँच नहीं करता। बिना वास्तविक PASS रिपोर्ट के COMPLETE न चुनें।</p>
      </div>
      {!canAdvanceStep3(data.step2Output) && <p className="save-error">Step-2 output खाली है — Step-3 BLOCKED रहेगा।</p>}
      <p className="demo-note">आखिरी 30-मिनट जाँच: {stamp(data.lastCheckAt)}</p>
    </div>
    {error && <p className="save-error" role="alert">{error}</p>}
    <details><summary>ट्रिगर और टिकट इतिहास ({events.length})</summary><ul>{events.map((e,i)=><li key={i}><time>{stamp(e.at)}</time>{e.text}</li>)}</ul></details>
  </section>;
}
