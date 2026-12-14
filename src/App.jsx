import { useEffect, useMemo, useState } from 'react';

const STORE_KEY = 'ai-guruji-work-tracker-v1';
const nowIso = () => new Date().toISOString();
const initialTask = () => ({
  id: crypto.randomUUID(),
  title: 'टाइमर और प्रगति ट्रैकर लागू करना',
  status: 'IN PROGRESS',
  createdAt: nowIso(),
  startedAt: null,
  endedAt: null,
  elapsedMs: 0,
  events: [{ at: nowIso(), text: 'टिकट बनाया गया; ऐप में वास्तविक काम शुरू होने की प्रतीक्षा।' }]
});
const readStore = () => {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { tasks: [initialTask()] };
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.tasks) ? parsed : { tasks: [initialTask()] };
  } catch {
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
  const [activeId, setActiveId] = useState(() => readStore().tasks.find(t => t.startedAt && !t.endedAt)?.id || null);
  const [tick, setTick] = useState(Date.now());
  const [draft, setDraft] = useState('');

  useEffect(() => { localStorage.setItem(STORE_KEY, JSON.stringify(data)); }, [data]);
  useEffect(() => {
    const timer = window.setInterval(() => setTick(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const tasks = data.tasks;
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
    const finishPatch = status === 'COMPLETE' ? {
      endedAt: task.endedAt || new Date(finishingAt).toISOString(),
      startedAt: null,
      elapsedMs: task.elapsedMs + (task.startedAt && !task.endedAt ? Math.max(0, finishingAt - new Date(task.startedAt).getTime()) : 0)
    } : {};
    updateTask(task.id, { status, ...finishPatch }, 'स्थिति बदली: ' + status);
    if (status === 'COMPLETE' && activeId === task.id) setActiveId(null);
  };
  const addTask = (event) => {
    event.preventDefault();
    const title = draft.trim();
    if (!title) return;
    setData(prev => ({ ...prev, tasks: [...prev.tasks, { id: crypto.randomUUID(), title, status: 'NOT STARTED', createdAt: nowIso(), startedAt: null, endedAt: null, elapsedMs: 0, events: [{ at: nowIso(), text: 'नया काम बनाया गया।' }] }] }));
    setDraft('');
  };

  return <main className="shell">
    <header className="top">
      <div><div className="eyebrow">AI GURUJI</div><h1>काम और समय ट्रैकर</h1><p>एक काम, एक टाइमर, साफ प्रगति।</p></div>
      <div className="live"><span className={activeTask ? 'dot running' : 'dot'}></span>{activeTask ? 'टाइमर चालू' : 'टाइमर रुका हुआ'}</div>
    </header>

    <section className="summary">
      <article><span>कुल काम</span><strong>{total}</strong></article>
      <article><span>पूरे काम</span><strong>{completed}</strong></article>
      <article><span>कुल दर्ज समय</span><strong className="time">{duration(totalTime)}</strong></article>
    </section>

    <section className="progress-card">
      <div className="progress-head"><strong>सत्यापित प्रगति</strong><strong>{percent}%</strong></div>
      <div className="track"><div className="fill" style={{ width: percent + '%' }} /></div>
      <small>गणना: COMPLETE काम ÷ कुल दर्ज काम। कोई अनुमानित प्रतिशत नहीं।</small>
    </section>

    <section className="add-card">
      <form onSubmit={addTask}>
        <label htmlFor="new-task">नया काम जोड़ें</label>
        <div className="add-row"><input id="new-task" value={draft} onChange={e => setDraft(e.target.value)} placeholder="काम का नाम लिखें" /><button type="submit">जोड़ें</button></div>
      </form>
    </section>

    <section className="task-list">
      <h2>काम की सूची</h2>
      {tasks.map(task => <article className="task" key={task.id}>
        <div className="task-title"><div><h3>{task.title}</h3><span className={'status ' + task.status.toLowerCase().replaceAll(' ', '-')}>{task.status}</span></div><strong className="clock">{duration(elapsedFor(task))}</strong></div>
        <div className="times"><span>शुरू: {stamp(task.startedAt || (task.events || []).find(e => e.text.startsWith('टाइमर शुरू'))?.at)}</span><span>समाप्त: {stamp(task.endedAt)}</span></div>
        <div className="actions">
          {task.startedAt && !task.endedAt ? <button className="stop" onClick={() => stop(task)}>रोकें</button> : <button disabled={!!activeTask || task.status === 'COMPLETE'} onClick={() => start(task)}>टाइमर शुरू करें</button>}
          <select aria-label="काम की स्थिति" value={task.status} onChange={e => changeStatus(task, e.target.value)}>
            <option>NOT STARTED</option><option>IN PROGRESS</option><option>COMPLETE</option><option>ERROR</option>
          </select>
        </div>
        <details><summary>काम का इतिहास ({(task.events || []).length})</summary><ul>{(task.events || []).slice().reverse().map((event, i) => <li key={i}><time>{stamp(event.at)}</time>{event.text}</li>)}</ul></details>
      </article>)}
      {!tasks.length && <p className="empty">अभी कोई काम दर्ज नहीं है।</p>}
    </section>
    <footer>रिकॉर्ड इसी ब्राउज़र में अपने-आप सेव होता है। पेज दोबारा खोलने पर चालू टाइमर की अवधि जारी रहती है।</footer>
  </main>;
}
