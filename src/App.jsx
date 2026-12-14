import { useEffect, useMemo, useState } from 'react';
import PageReceipt from './PageReceipt';

const STORE_KEY = 'ai-guruji-work-tracker-v1';
const nowIso = () => new Date().toISOString();
const makeId = () => globalThis.crypto?.randomUUID?.() || 'task-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
const initialTask = () => ({
  id: makeId(), title: 'मास्टर ट्रैकर की जाँच और सक्रिय करना', status: 'IN PROGRESS',
  createdAt: nowIso(), startedAt: null, endedAt: null, elapsedMs: 0,
  events: [{ at: nowIso(), text: 'टिकट बनाया गया; वास्तविक टेस्ट बाकी है।' }]
});
let storageRecoveryNotice = '';

const readStore = () => {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { tasks: [initialTask()] };
    const parsed = JSON.parse(raw);
    const validStatuses = ['NOT STARTED', 'IN PROGRESS', 'COMPLETE', 'ERROR'];
    const validTask = task => task && typeof task.id === 'string' && task.id.trim() &&
      typeof task.title === 'string' && task.title.trim() &&
      validStatuses.includes(task.status) &&
      Number.isFinite(task.elapsedMs) && task.elapsedMs >= 0 &&
      (task.tags === undefined || (Array.isArray(task.tags) && task.tags.every(tag => typeof tag === 'string'))) &&
      Array.isArray(task.events) && task.events.every(item => item && typeof item.text === 'string' && typeof item.at === 'string' && Number.isFinite(Date.parse(item.at)));
    if (!parsed || !Array.isArray(parsed.tasks) || !parsed.tasks.every(validTask) ||
        new Set(parsed.tasks.map(task => task.id)).size !== parsed.tasks.length ||
        parsed.tasks.filter(task => task.startedAt && !task.endedAt).length > 1) {
      throw new Error('ट्रैकर डेटा का प्रारूप सही नहीं है।');
    }
    return parsed;
  } catch (error) {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const recoveryKey = STORE_KEY + '-recovery-' + new Date().toISOString().replace(/[:.]/g, '-');
        localStorage.setItem(recoveryKey, raw);
        storageRecoveryNotice = 'पुराना रिकॉर्ड पढ़ने में समस्या आई। मूल डेटा की सुरक्षित कॉपी इस डिवाइस में रखी गई है (' + recoveryKey + ')। सुरक्षित कॉपी को हटाएँ नहीं।';
      }
    } catch {
      storageRecoveryNotice = 'पुराना रिकॉर्ड पढ़ने में समस्या आई और सुरक्षित कॉपी नहीं बन सकी। ब्राउज़र डेटा साफ न करें।';
    }
    return { tasks: [initialTask()] };
  }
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
  const [activeId, setActiveId] = useState(() => data.tasks.find(t => t.startedAt && !t.endedAt)?.id || null);
  const [tick, setTick] = useState(Date.now());
  const [draft, setDraft] = useState('');
  const [tagDraft, setTagDraft] = useState('');
  const [filterTag, setFilterTag] = useState('ALL');
  const [saveState, setSaveState] = useState('जाँच जारी');
  const [saveError, setSaveError] = useState('');
  const [loadWarning] = useState(storageRecoveryNotice);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
      setSaveState('इस डिवाइस में सेव');
      setSaveError('');
    } catch (error) {
      setSaveState('सेव नहीं हुआ');
      setSaveError(error?.message || 'ब्राउज़र स्टोरेज उपलब्ध नहीं है। बैकअप डाउनलोड करें।');
    }
  }, [data]);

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
    const backup = { app: 'AI Guruji Master Tracker', version: 1, exportedAt: nowIso(), tasks: data.tasks };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'ai-guruji-tracker-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click(); URL.revokeObjectURL(url);
  };
  const importBackup = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const validStatuses = ['NOT STARTED', 'IN PROGRESS', 'COMPLETE', 'ERROR'];
      const validDate = value => value === null || (typeof value === 'string' && Number.isFinite(Date.parse(value)));
      const validTask = task => task && typeof task.id === 'string' && task.id.trim() &&
        typeof task.title === 'string' && task.title.trim() &&
        validStatuses.includes(task.status) &&
        validDate(task.createdAt) && validDate(task.startedAt) && validDate(task.endedAt) &&
        Number.isFinite(task.elapsedMs) && task.elapsedMs >= 0 &&
        (task.tags === undefined || (Array.isArray(task.tags) && task.tags.every(tag => typeof tag === 'string'))) &&
        Array.isArray(task.events) && task.events.every(item => item && validDate(item.at) && typeof item.text === 'string');
      if (parsed.app !== 'AI Guruji Master Tracker' || parsed.version !== 1 ||
          !Array.isArray(parsed.tasks) || !parsed.tasks.every(validTask) ||
          new Set(parsed.tasks.map(task => task.id)).size !== parsed.tasks.length ||
          parsed.tasks.filter(task => task.startedAt && !task.endedAt).length > 1) {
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

    <section className="welcome-card">
      <div className="section-kicker">OWNER CONTROL CENTER</div>
      <h2>नमस्ते। आज का काम यहीं से देखें।</h2>
      <p>AI Guruji का मुख्य नियंत्रण केंद्र। वास्तविक कनेक्शन की स्थिति केवल जाँच के प्रमाण के बाद बदलेगी।</p>
      <div className="welcome-pills"><span>मोबाइल-फ्रेंडली</span><span>मालिक की अनुमति जरूरी</span><span>कोई वित्तीय लेन-देन नहीं</span></div>
    </section>

    <section className="panel-section">
      <div className="section-heading"><div><div className="section-kicker">PLATFORM STATUS</div><h2>प्लेटफॉर्म कनेक्शन</h2></div><span className="demo-tag">कनेक्शन जाँच लंबित</span></div>
      <div className="platform-grid">
        <article className="platform-card"><span className="platform-icon">TG</span><div><strong>Telegram</strong><small>मुख्य प्लेटफॉर्म</small></div><b className="state pending">NOT VERIFIED</b></article>
        <article className="platform-card"><span className="platform-icon">WA</span><div><strong>WhatsApp</strong><small>बैकअप चैनल</small></div><b className="state pending">NOT CONNECTED</b></article>
        <article className="platform-card"><span className="platform-icon">f</span><div><strong>Facebook</strong><small>अनुमति/कनेक्टर बाकी</small></div><b className="state pending">NOT CONNECTED</b></article>
        <article className="platform-card"><span className="platform-icon">＋</span><div><strong>अन्य प्लेटफॉर्म</strong><small>अधिकृत होने पर जोड़ें</small></div><b className="state neutral">NOT VERIFIED</b></article>
      </div>
    </section>

    <section className="panel-section planner-card">
      <div className="section-kicker">AI WORK PLANNER</div>
      <h2>काम की अगली प्राथमिकताएँ</h2>
      <ol className="planner-list">
        <li><span className="planner-number">1</span><div><strong>मुख्य मोबाइल डैशबोर्ड</strong><small>मौजूदा ट्रैकर को सुरक्षित रखते हुए</small></div><b className="state in-progress-label">IN PROGRESS</b></li>
        <li><span className="planner-number">2</span><div><strong>ऐप बिल्ड और मोबाइल स्क्रीन टेस्ट</strong><small>बिल्ड चलाकर परिणाम दर्ज करना</small></div><b className="state pending">PENDING</b></li>
        <li><span className="planner-number">3</span><div><strong>Telegram/WhatsApp कनेक्शन जाँच</strong><small>सुरक्षित आधिकारिक अनुमति के बाद</small></div><b className="state neutral">BLOCKED</b></li>
      </ol>
      <p className="demo-note">ये AI Guruji की वर्तमान निर्माण प्राथमिकताएँ हैं। स्वचालित काम केवल वास्तविक कनेक्शन और अनुमति मिलने के बाद सक्रिय होगा।</p>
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

    <PageReceipt />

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

    <section className="add-card">
      <form onSubmit={addTask}>
        <label htmlFor="new-task">नया काम जोड़ें</label>
        <div className="add-row"><input id="new-task" value={draft} onChange={e => setDraft(e.target.value)} placeholder="काम का नाम लिखें" /><button type="submit">जोड़ें</button></div>
        <div className="tag-entry"><input aria-label="काम के टैग" value={tagDraft} onChange={e => setTagDraft(e.target.value)} placeholder="टैग लिखें (कॉमा से अलग करें)" /></div>
      </form>
      <div className="backup-row">
        <button type="button" onClick={exportBackup}>बैकअप डाउनलोड</button>
        <label className="restore-button" htmlFor="restore-backup">बैकअप वापस लाएँ</label>
        <input id="restore-backup" className="file-input" type="file" accept="application/json,.json" onChange={importBackup} />
      </div>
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
