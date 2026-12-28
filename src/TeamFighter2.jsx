import { useMemo, useState } from 'react';

const STORE_KEY = 'ai-guruji-team-fighter-2-manual-v1';
const COLORS = ['RED', 'GREEN', 'VIOLET', 'UNKNOWN'];
const SIZES = ['BIG', 'SMALL', 'UNKNOWN'];
const freshId = () => globalThis.crypto?.randomUUID?.() || 'result-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
const readRows = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter(row => row && typeof row.id === 'string' && typeof row.issue === 'string' && Number.isInteger(row.number) && row.number >= 0 && row.number <= 9) : [];
  } catch { return []; }
};
const card = { background: '#101a2b', border: '1px solid #26364d', borderRadius: 14, padding: 14, color: '#e8eef8' };
const field = { width: '100%', boxSizing: 'border-box', padding: '11px 12px', borderRadius: 9, border: '1px solid #34445d', background: '#0b1321', color: '#f8fafc', marginTop: 5 };
const button = { padding: '10px 14px', borderRadius: 9, border: '1px solid #3b82f6', background: '#1d4ed8', color: 'white', fontWeight: 700 };

export default function TeamFighter2() {
  const [rows, setRows] = useState(readRows);
  const [issue, setIssue] = useState('');
  const [number, setNumber] = useState('0');
  const [color, setColor] = useState('UNKNOWN');
  const [size, setSize] = useState('UNKNOWN');
  const [note, setNote] = useState('');
  const [status, setStatus] = useState('LOCAL ONLY · MANUAL ENTRY');
  const [filter, setFilter] = useState('ALL');

  const persist = next => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(next));
      setRows(next);
      setStatus('SAVED ON THIS DEVICE');
    } catch {
      setStatus('SAVE FAILED · EXPORT NOT AVAILABLE');
    }
  };
  const add = event => {
    event.preventDefault();
    const cleanIssue = issue.trim();
    if (!cleanIssue) { setStatus('ISSUE / PERIOD ID REQUIRED'); return; }
    if (rows.some(row => row.issue === cleanIssue)) { setStatus('DUPLICATE ISSUE ID · NOT ADDED'); return; }
    const next = [{ id: freshId(), issue: cleanIssue, number: Number(number), color, size, note: note.trim(), enteredAt: new Date().toISOString() }, ...rows];
    persist(next);
    setIssue(''); setNote('');
  };
  const stats = useMemo(() => {
    const count = rows.length;
    const numbers = Array.from({ length: 10 }, (_, n) => ({ label: String(n), count: rows.filter(r => r.number === n).length }));
    const colors = COLORS.map(label => ({ label, count: rows.filter(r => r.color === label).length }));
    const sizes = SIZES.map(label => ({ label, count: rows.filter(r => r.size === label).length }));
    return { count, numbers, colors, sizes };
  }, [rows]);
  const visible = filter === 'ALL' ? rows : rows.filter(r => r.color === filter || r.size === filter);
  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ schema: 'team-fighter-manual-v1', exportedAt: new Date().toISOString(), rows }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'team-fighter-2-manual-results.json'; a.click(); URL.revokeObjectURL(url);
    setStatus('JSON BACKUP EXPORTED');
  };

  return <section style={{ ...card, margin: '22px 0', fontFamily: 'system-ui, sans-serif' }}>
    <header style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
      <div><div style={{ color: '#60a5fa', fontSize: 12, fontWeight: 800, letterSpacing: 1.5 }}>AI GURUJI · ANALYSIS MODULE</div><h2 style={{ margin: '5px 0', fontSize: 23 }}>TEAM FIGHTER 2.0</h2><div style={{ color: '#9fb0c7', fontSize: 13 }}>Manual result register · descriptive analysis only</div></div>
      <span style={{ border: '1px solid #2563eb', borderRadius: 20, padding: '6px 10px', color: '#93c5fd', fontSize: 11, fontWeight: 800 }}>LOCAL / NO BETTING</span>
    </header>
    <div style={{ marginTop: 14, padding: 11, borderRadius: 10, background: '#17243a', color: '#cbd5e1', fontSize: 13 }}>
      परिणाम स्वयं दर्ज करें। यह मॉड्यूल केवल इतिहास और आवृत्ति दिखाता है; अगला नंबर, जीत की गारंटी या दांव की सलाह नहीं देता।
    </div>
    <form onSubmit={add} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(145px,1fr))', gap: 10, marginTop: 16 }}>
      <label style={{ fontSize: 12, color: '#cbd5e1' }}>Issue / Period ID<input value={issue} onChange={e => setIssue(e.target.value)} placeholder="जैसे 20261219001" style={field} /></label>
      <label style={{ fontSize: 12, color: '#cbd5e1' }}>Result Number<select value={number} onChange={e => setNumber(e.target.value)} style={field}>{Array.from({length:10},(_,n)=><option key={n} value={n}>{n}</option>)}</select></label>
      <label style={{ fontSize: 12, color: '#cbd5e1' }}>Color<select value={color} onChange={e => setColor(e.target.value)} style={field}>{COLORS.map(v=><option key={v}>{v}</option>)}</select></label>
      <label style={{ fontSize: 12, color: '#cbd5e1' }}>Big / Small<select value={size} onChange={e => setSize(e.target.value)} style={field}>{SIZES.map(v=><option key={v}>{v}</option>)}</select></label>
      <label style={{ fontSize: 12, color: '#cbd5e1', gridColumn: '1 / -1' }}>नोट (वैकल्पिक)<input value={note} onChange={e => setNote(e.target.value)} placeholder="स्रोत / सत्यापन टिप्पणी" style={field} /></label>
      <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 9, flexWrap: 'wrap' }}><button type="submit" style={button}>+ परिणाम सेव करें</button><button type="button" onClick={exportJson} style={{ ...button, background: '#24364f', borderColor: '#53657d' }}>JSON बैकअप डाउनलोड</button></div>
    </form>
    <div style={{ color: '#93c5fd', fontSize: 11, marginTop: 9 }}>{status}</div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(125px,1fr))', gap: 9, marginTop: 16 }}>
      <div style={{ ...card, padding: 12 }}><div style={{ color: '#9fb0c7', fontSize: 12 }}>कुल दर्ज परिणाम</div><strong style={{ fontSize: 25 }}>{stats.count}</strong></div>
      <div style={{ ...card, padding: 12 }}><div style={{ color: '#9fb0c7', fontSize: 12 }}>अंतिम दर्ज समय</div><strong style={{ fontSize: 13 }}>{rows[0] ? new Date(rows[0].enteredAt).toLocaleString('hi-IN') : 'अभी कोई रिकॉर्ड नहीं'}</strong></div>
    </div>
    <h3 style={{ margin: '18px 0 8px', fontSize: 16 }}>Number frequency</h3>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,minmax(0,1fr))', gap: 7 }}>
      {stats.numbers.map(item => <div key={item.label} style={{ background: '#0b1321', border: '1px solid #26364d', borderRadius: 9, padding: 9, textAlign: 'center' }}><strong style={{ fontSize: 19 }}>{item.label}</strong><div style={{ color: '#9fb0c7', fontSize: 11 }}>{item.count} बार</div></div>)}
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 10, marginTop: 14 }}>
      {[['Color frequency',stats.colors],['Big / Small frequency',stats.sizes]].map(([title,items])=><div key={title} style={{ ...card, padding: 12 }}><h3 style={{ margin: '0 0 9px', fontSize: 14 }}>{title}</h3>{items.map(item=><div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', color: '#cbd5e1', fontSize: 12 }}><span>{item.label}</span><strong>{item.count}</strong></div>)}</div>)}
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
      <h3 style={{ margin: 0, fontSize: 16 }}>Result log</h3>
      <select aria-label="Filter result log" value={filter} onChange={e => setFilter(e.target.value)} style={{ ...field, width: 160, marginTop: 0 }}><option value="ALL">सभी रिकॉर्ड</option>{[...COLORS,...SIZES].map(v=><option key={v}>{v}</option>)}</select>
    </div>
    <div style={{ overflowX: 'auto', marginTop: 8 }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 520, fontSize: 12 }}>
        <thead><tr>{['समय','Issue ID','Number','Color','Size','नोट'].map(h=><th key={h} style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #34445d', color: '#93c5fd' }}>{h}</th>)}</tr></thead>
        <tbody>{visible.slice(0,100).map(row=><tr key={row.id}>{[new Date(row.enteredAt).toLocaleString('hi-IN'),row.issue,row.number,row.color,row.size,row.note || '—'].map((v,i)=><td key={i} style={{ padding: 8, borderBottom: '1px solid #26364d', color: '#dbe5f3' }}>{v}</td>)}</tr>)}</tbody>
      </table>
      {!visible.length && <p style={{ color: '#9fb0c7', fontSize: 13 }}>अभी कोई परिणाम दर्ज नहीं है।</p>}
    </div>
  </section>;
}
