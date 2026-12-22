import { useEffect, useMemo, useRef, useState } from 'react';
import PageReceipt from './PageReceipt';
import EngineOperations from './EngineOperations';
import HomeOperations from './HomeOperations';
import Health from './Health';
import TriggerTicketTracker from './TriggerTicketTracker';
import { safeStorage, STORAGE_KEYS } from './storage';
import { isValidStoredData, isValidBackup } from './trackerData';

const STORE_KEY = STORAGE_KEYS.tracker;
const nowIso = () => new Date().toISOString();
const makeId = () => globalThis.crypto?.randomUUID?.() || 'task-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
const initialTask = () => ({
  id: makeId(), title: 'मास्टर ट्रैकर की जाँच और सक्रिय करना', status: 'IN PROGRESS',
  createdAt: nowIso(), startedAt: null, endedAt: null, elapsedMs: 0,
  events: [{ at: nowIso(), text: 'टिकट बनाया गया; वास्तविक टेस्ट बाकी है।' }]
});
let storageRecoveryNotice = '';

const readStore = () => {
  const result = safeStorage.readJSON(STORE_KEY, { tasks: [initialTask()] }, isValidStoredData);
  if (result.recovered) storageRecoveryNotice = result.corruptKey
    ? 'पुराना रिकॉर्ड खराब था। मूल डेटा की अलग सुरक्षित कॉपी बनाई गई और उपलब्ध बैकअप से रिकवरी की गई।'
    : 'पुराना रिकॉर्ड पढ़ा नहीं जा सका। सुरक्षित बैकअप उपलब्ध न होने पर नया खाली रिकॉर्ड शुरू हुआ।';
  return result.value;
};
const duration = (ms) => {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(seconds / 3600)).padStart(2, '0');
  const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');
  return h + ':' + m + ':' + s;
};
const stamp = (value) => value ? new Date(value).toLocaleString('hi-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'रिकॉर्ड नहीं';

export default function App() {
  const [data, setData] = useState(readStore);
  const dataRef = useRef(data);
  dataRef.current = data;
  const [activeId, setActiveId] = useState(() => data.tasks.find(t => t.startedAt && !t.endedAt)?.id || null);
  const [tick, setTick] = useState(Date.now());
  const [draft, setDraft] = useState('');
  const [tagDraft, setTagDraft] = useState('');
  const [filterTag, setFilterTag] = useState('ALL');
  const [saveState, setSaveState] = useState('जाँच जारी');
  const [saveError, setSaveError] = useState('');
  const [backupText, setBackupText] = useState('');
  const [healthOpen, setHealthOpen] = useState(false);
  const [loadWarning] = useState(storageRecoveryNotice);

  useEffect(() => {
    try {
      const result = safeStorage.writeJSON(STORE_KEY, data);
      if (!result.ok) throw new Error(result.error || 'सेव नहीं हुआ');
      setSaveState(result.mode === 'MEMORY' ? 'अस्थायी मेमोरी में सेव' : 'इस डिवाइस में सेव');
      setSaveError(result.warning || '');
    } catch (error) {
      setSaveState('सेव नहीं हुआ');
      setSaveError(error?.message || 'ब्राउज़र स्टोरेज उपलब्ध नहीं है। बैकअप डाउनलोड करें।');
    }
  }, [data]);

  useEffect(() => safeStorage.startAutoBackup(STORE_KEY, () => dataRef.current), []);

  useEffect(() => {
    const timer = window.setInterval(() => setTick(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const tasks = data.tasks;
  const allTags = [...new Set(tasks.flatMap(task => Array.isArray(task.tags) ? task.tags : []))].sort((a, b) => a.localeCompare(b, 'hi')); 
  const visibleTasks = filterTag === 'ALL' ? tasks : tasks.filter(task => (task.tags || []).includes(filterTag));
  const activeTask = tasks.find(t => t.id === activeId && t.startedAt && !t.endedAt);
  const elapsedFor = (task) => task.elapsedMs + (task.startedAt && !task.endedAt ? Math.max(0, tick - new Date(task.startedAt).getTime()) : 0);
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'COMPLETE').length;
  const percent = total ? Math.round(completed / total * 100) : 0;
  const totalTime = useMemo(() => tasks.reduce((sum, t) => sum + elapsedFor(t), 0), [tasks, tick]);

  const updateTask = (id, patch, eventText) => setData(prev => ({
    ...prev,
    tasks: prev.tasks.map(t => t.id !== id ? t : ({
      ...t, ...patch,
      events: eventText ? [...(t.events || []), { at: nowIso(), text: eventText }] : t.events
    }))
  }));

  const start = (task) => {
    if (activeTask && activeTask.id !== task.id) return;
    const at = nowIso();
    updateTask(task.id, { status: 'IN PROGRESS', startedAt: at, endedAt: null }, 'टाइमर शुरू: ' + stamp(at));
    setActiveId(task.id);
  };
  const stop = (task) => {
    const end = Date.now();
    const startMs = task.startedAt ? new Date(task.startedAt).getTime() : end;
    const elapsedMs = task.elapsedMs + Math.max(0, end - startMs);
    updateTask(task.id, { elapsedMs, startedAt: null, endedAt: nowIso() }, 'टाइमर रोका: ' + stamp(nowIso()) + ' · कुल समय ' + duration(elapsedMs));
    setActiveId(null);
  };
  const changeStatus = (task, status) => {
    const finishingAt = Date.now();
    const isRunning = !!(task.startedAt && !task.endedAt);
    const shouldStopTimer = isRunning && status !== 'IN PROGRESS';
    const finishPatch = shouldStopTimer ? {
      endedAt: new Date(finishingAt).toISOString(),
      startedAt: null,
      elapsedMs: task.elapsedMs + Math.max(0, finishingAt - new Date(task.startedAt).getTime())
    } : {};
    updateTask(task.id, { status, ...finishPatch }, 'स्थिति बदली: ' + status + (shouldStopTimer ? ' · टाइमर अपने-आप रोका गया।' : ''));
    if (shouldStopTimer && activeId === task.id) setActiveId(null);
  };
  const addTask = (event) => {
    event.preventDefault();
    const title = draft.trim();
    if (!title) return;
    const tags = [...new Set(tagDraft.split(',').map(tag => tag.trim()).filter(Boolean))];
    setData(prev => ({ ...prev, tasks: [...prev.tasks, { id: makeId(), title, tags, status: 'NOT STARTED', createdAt: nowIso(), startedAt: null, endedAt: null, elapsedMs: 0, events: [{ at: nowIso(), text: 'नया काम बनाया गया।' + (tags.length ? ' टैग: ' + tags.join(', ') : '') }] }] }));
    setDraft('');
    setTagDraft('');
  };
  const exportBackup = () => {
    const text = safeStorage.exportBackupText(STORE_KEY, data);
    setBackupText(text);
    safeStorage.createBackup(STORE_KEY, data);
  };
  const copyBackup = async () => {
    const text = backupText || safeStorage.exportBackupText(STORE_KEY, data);
    if (!backupText) setBackupText(text);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(text);
      else {
        const field = document.getElementById('backup-text');
        field.focus(); field.select();
        if (!document.execCommand('copy')) throw new Error('कॉपी उपलब्ध नहीं');
      }
      setSaveState('बैकअप कॉपी हुआ');
    } catch {
      const field = document.getElementById('backup-text');
      field.focus(); field.select();
      setSaveError('कॉपी नहीं हुआ। टेक्स्ट चुनकर Copy करें।');
    }
  };
  const loadPastedBackup = () => {
    const result = safeStorage.restoreBackupText(backupText, STORE_KEY, value => isValidStoredData(value));
    if (!result.ok) { setSaveError(result.error); return; }
    setData(result.data);
    setActiveId(result.data.tasks.find(t => t.startedAt && !t.endedAt)?.id || null);
    setSaveError('');
    setSaveState('बैकअप वापस लोड हुआ');
  };
  const importBackup = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!isValidBackup(parsed)) {
        throw new Error('बैकअप का प्रारूप या काम का रिकॉर्ड सही नहीं है। मूल सूची सुरक्षित रखी गई है।');
      }
      if (!window.confirm('मौजूदा सूची की जगह बैकअप की सूची लोड करें? पहले वर्तमान सूची का बैकअप डाउनलोड कर लें।')) return;
      setData({ tasks: parsed.tasks });
      setActiveId(parsed.tasks.find(t => t.startedAt && !t.endedAt)?.id || null);
      setSaveError('');
    } catch (error) {
      setSaveError(error?.message || 'बैकअप पढ़ा नहीं जा सका।');
    } finally {
      event.target.value = '';
    }
  };

  return <main className="shell">
    <header className="top">
      <div><div className="eyebrow">AI GURUJI</div><h1>मास्टर काम और समय ट्रैकर</h1><p>हर काम का स्टेटस, समय और इतिहास।</p></div>
      <div className="live"><span className={activeTask ? 'dot running' : 'dot'}></span>{activeTask ? 'टाइमर चालू' : 'टाइमर रुका हुआ'}</div>
    </header>

    <div className="health-toggle-row"><button type="button" onClick={() => setHealthOpen(value => !value)}>{healthOpen ? 'Health बंद करें' : 'Health स्थिति देखें'}</button></div>
    {healthOpen && <Health storageStatus={safeStorage.getStatus().mode} saveStatus={saveState} />}

    <section className="welcome-card">
      <div className="guruji-profile">
        <img className="guruji-avatar" src="https://www.dropbox.com/scl/fi/r9kt1q69r85mefwrl13ex/AI_Guruji_DP.png?rlkey=fr1mzzisjqyadz2mqqhvcgdls&raw=1" alt="AI Guruji" loading="eager" onError={(event) => { event.currentTarget.style.display = "none"; }} />
        <div className="guruji-profile-label"><strong>AI गुरुजी</strong><span>आपके काम का साथी</span></div>
      </div>
      <div className="section-kicker">OWNER CONTROL CENTER</div>
      <h2>नमस्ते। आज का काम यहीं से देखें।</h2>
      <p>AI Guruji का मुख्य नियंत्रण केंद्र। वास्तविक कनेक्शन की स्थिति केवल जाँच के प्रमाण के बाद बदलेगी।</p>
      <div className="welcome-pills"><span>मोबाइल-फ्रेंडली</span><span>मालिक की अनुमति जरूरी</span><span>कोई वित्तीय लेन-देन नहीं</span></div>
    </section>

    <section className="panel-section">
      <div className="section-heading"><div><div className="section-kicker">PLATFORM STATUS</div><h2>प्लेटफॉर्म कनेक्शन</h2></div><span className="demo-tag">कनेक्शन जाँच लंबित</span></div>
      <div className="platform-grid">
        <article className="platform-card"><span className="platform-icon">TG</span><div><strong>Telegram</strong><small>मालिक ने कनेक्शन चालू होने की पुष्टि की; डिलीवरी टेस्ट बाकी</small></div><b className="state pending">OWNER-REPORTED CONNECTED</b></article>
        <article className="platform-card"><span className="platform-icon">WA</span><div><strong>WhatsApp</strong><small>बैकअप चैनल</small></div><b className="state pending">NOT CONNECTED</b></article>
        <article className="platform-card"><span className="platform-icon">f</span><div><strong>Facebook</strong><small>अनुमति/कनेक्टर बाकी</small></div><b className="state pending">NOT CONNECTED</b></article>
        <article className="platform-card"><span className="platform-icon">＋</span><div><strong>अन्य प्लेटफॉर्म</strong><small>अधिकृत होने पर जोड़ें</small></div><b className="state neutral">NOT VERIFIED</b></article>
      </div>
    </section>

    <section className="panel-section planner-card">
      <div className="section-kicker">AI WORK PLANNER · VERIFIED BUILD RECORD</div>
      <h2>वास्तविक काम और उनकी स्थिति</h2>
      <ol className="planner-list">
        <li><span className="planner-number">1</span><div><strong>मास्टर ट्रैकर वेब Preview</strong><small>Vercel Preview READY · HTTP 200 · Production अपरिवर्तित</small></div><b className="state complete">VERIFIED</b></li>
        <li><span className="planner-number">2</span><div><strong>वेब टेस्ट और Chromium स्क्रीन टेस्ट</strong><small>GitHub Actions Run #185 · टेस्ट और Vite Build पास</small></div><b className="state complete">PASS</b></li>
        <li><span className="planner-number">3</span><div><strong>Android Debug APK निर्माण</strong><small>GitHub Actions Run #185 · APK Build पास; फोन पर इंस्टॉल/टेस्ट बाकी</small></div><b className="state in-progress-label">BUILD PASS · DEVICE TEST PENDING</b></li>
        <li><span className="planner-number">4</span><div><strong>Master और Page-4 Ticket ID Binder</strong><small>अलग ID और Copy बटन कोड में शामिल; Preview में उपलब्ध</small></div><b className="state complete">VERIFIED</b></li>
        <li><span className="planner-number">5</span><div><strong>15-मिनट Android Ticket Alerts</strong><small>120 अलर्ट / 30 घंटे शेड्यूल करने का कोड; फोन अनुमति और वास्तविक अलर्ट टेस्ट बाकी</small></div><b className="state in-progress-label">DEVICE TEST PENDING</b></li>
        <li><span className="planner-number">6</span><div><strong>GitHub PR #12</strong><small>Draft और unmerged; Production में बदलाव नहीं किया गया</small></div><b className="state pending">REVIEW PENDING</b></li>
        <li><span className="planner-number">7</span><div><strong>Telegram / WhatsApp कनेक्शन</strong><small>अभी वास्तविक कनेक्शन प्रमाण उपलब्ध नहीं</small></div><b className="state neutral">NOT CONNECTED</b></li>
      </ol>
      <p className="demo-note">स्थिति केवल उपलब्ध CI, GitHub और Vercel प्रमाण पर आधारित है। APK फोन पर जाँचा नहीं गया है। Telegram/WhatsApp स्वतः कनेक्ट नहीं माने जाएँगे।</p>
      <p className="demo-note"><a href="https://github.com/babitasharman595-spec/AI-Guruji-Master-Planning/actions/runs/49782812913" target="_blank" rel="noreferrer">Build प्रमाण · GitHub Actions Run #185</a> · <a href="https://github.com/babitasharman595-spec/AI-Guruji-Master-Planning/pull/12" target="_blank" rel="noreferrer">PR #12 स्थिति</a></p>
    </section>

    <section className="panel-section">
      <div className="section-heading"><div><div className="section-kicker">OWNER APPROVAL</div><h2>मालिक की मंजूरी वाले काम</h2></div></div>
      <div className="approval-grid">
        <div><strong>पोस्ट / संदेश प्रकाशित करना</strong><small>पहले मालिक की मंजूरी</small></div>
        <div><strong>खर्च / भुगतान</strong><small>AI Guruji में वित्तीय लेन-देन नहीं</small></div>
        <div><strong>डिलीट / अकाउंट बंद करना</strong><small>स्पष्ट मंजूरी जरूरी</small></div>
        <div><strong>पासवर्ड / OTP / सीक्रेट</strong><small>चैट में साझा नहीं करना</small></div>
      </div>
    </section>

    <EngineOperations />

    <PageReceipt />

    <TriggerTicketTracker />

    <section className="summary">
      <article><span>कुल काम</span><strong>{total}</strong></article>
      <article><span>पूरे काम</span><strong>{completed}</strong></article>
      <article><span>कुल दर्ज समय</span><strong className="time">{duration(totalTime)}</strong></article>
    </section>

    <section className="progress-card">
      <div className="progress-head"><strong>दर्ज प्रगति</strong><strong>{percent}%</strong></div>
      <div className="track"><div className="fill" style={{ width: percent + '%' }} /></div>
      <small>गणना: COMPLETE काम ÷ कुल दर्ज काम। यह पूरे प्रोजेक्ट की पूर्णता नहीं है।</small>
    </section>

    <section className="add-card" id="records-panel">
      <form onSubmit={addTask}>
        <label htmlFor="new-task">नया काम जोड़ें</label>
        <div className="add-row"><input id="new-task" value={draft} onChange={e => setDraft(e.target.value)} placeholder="काम का नाम लिखें" /><button type="submit">जोड़ें</button></div>
        <div className="tag-entry"><input aria-label="काम के टैग" value={tagDraft} onChange={e => setTagDraft(e.target.value)} placeholder="टैग लिखें (कॉमा से अलग करें)" /></div>
      </form>
      <div className="backup-row">
        <button type="button" onClick={exportBackup}>बैकअप बनाएँ</button>
        <button type="button" onClick={copyBackup}>कॉपी करें</button>
        <button type="button" onClick={loadPastedBackup}>चिपकाया बैकअप लोड करें</button>
        <label className="restore-button" htmlFor="restore-backup">फ़ाइल बैकअप वापस लाएँ</label>
        <input id="restore-backup" className="file-input" type="file" accept="application/json,.json" onChange={importBackup} />
      </div>
      <label htmlFor="backup-text">बैकअप टेक्स्ट (कॉपी/पेस्ट करें)</label>
      <textarea id="backup-text" value={backupText} onChange={event => setBackupText(event.target.value)} rows={7} placeholder="बैकअप बनाएँ या यहाँ JSON पेस्ट करें" />
      <p className="save-state" role="status">रिकॉर्ड स्थिति: {saveState}</p>
      {loadWarning && <p className="save-error" role="alert">रिकॉर्ड सुरक्षा: {loadWarning}</p>}
      {saveError && <p className="save-error" role="alert">ध्यान दें: {saveError}</p>}
    </section>

    <section className="task-list">
      <h2>काम की सूची</h2>
      <div className="filter-row"><label htmlFor="task-tag-filter">टैग से छाँटें</label><select id="task-tag-filter" value={filterTag} onChange={e => setFilterTag(e.target.value)}><option value="ALL">सभी काम</option>{allTags.map(tag => <option key={tag} value={tag}>{tag}</option>)}</select></div>
      {visibleTasks.map(task => <article className="task" key={task.id}>
        <div className="task-title"><div><h3>{task.title}</h3><span className={'status ' + task.status.toLowerCase().replaceAll(' ', '-')}>{task.status}</span>{(task.tags || []).length > 0 && <div className="task-tags">{task.tags.map(tag => <span key={tag}>#{tag}</span>)}</div>}</div><strong className="clock">{duration(elapsedFor(task))}</strong></div>
        <div className="times"><span>टिकट: {task.id.slice(0, 12)}</span><span>शुरू: {stamp(task.startedAt || (task.events || []).find(e => e.text.startsWith('टाइमर शुरू'))?.at)}</span><span>समाप्त: {stamp(task.endedAt)}</span></div>
        <div className="actions">
          {task.startedAt && !task.endedAt ? <button className="stop" onClick={() => stop(task)}>रोकें</button> : <button disabled={!!activeTask || task.status === 'COMPLETE'} onClick={() => start(task)}>टाइमर शुरू करें</button>}
          <select aria-label="काम की स्थिति" value={task.status} onChange={e => changeStatus(task, e.target.value)}>
            <option>NOT STARTED</option><option>IN PROGRESS</option><option>COMPLETE</option><option>ERROR</option>
          </select>
        </div>
        <details><summary>काम का इतिहास ({(task.events || []).length})</summary><ul>{(task.events || []).slice().reverse().map((event, i) => <li key={i}><time>{stamp(event.at)}</time>{event.text}</li>)}</ul></details>
      </article>)}
      {!tasks.length && <p className="empty">अभी कोई काम दर्ज नहीं है।</p>}
      {!!tasks.length && !visibleTasks.length && <p className="empty">इस टैग में कोई काम नहीं है।</p>}
    </section>
    <footer>रिकॉर्ड इस ब्राउज़र/डिवाइस में सेव होता है। दूसरे डिवाइस या क्लाउड पर अपने-आप sync नहीं होता। नियमित बैकअप डाउनलोड करें। WhatsApp की जरूरत नहीं।</footer>
  </main>;
}
