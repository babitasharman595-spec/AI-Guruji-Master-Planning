import { useCallback, useEffect, useState } from 'react';

const CACHE_KEY = 'ai-guruji-github-build-report-v1';
const API = 'https://api.github.com/repos/babitasharman595-spec/AI-Guruji-Master-Planning/actions/runs?per_page=5';

function readCache() {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY) || '[]'); } catch { return []; }
}
function saveCache(items) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(items)); return true; } catch { return false; }
}
function formatTime(value) {
  if (!value) return 'उपलब्ध नहीं';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'उपलब्ध नहीं' : date.toLocaleString('hi-IN');
}
function elapsed(start, end) {
  if (!start || !end) return 'चल रहा है / उपलब्ध नहीं';
  const ms = Math.max(0, new Date(end).getTime() - new Date(start).getTime());
  const sec = Math.floor(ms / 1000);
  return [Math.floor(sec / 3600), Math.floor((sec % 3600) / 60), sec % 60]
    .map(n => String(n).padStart(2, '0')).join(':');
}

export default function GitHubReportSync() {
  const [runs, setRuns] = useState(readCache);
  const [mode, setMode] = useState(() => navigator.onLine ? 'CONNECTING' : 'OFFLINE');
  const [updatedAt, setUpdatedAt] = useState('');
  const [error, setError] = useState('');

  const sync = useCallback(async () => {
    if (!navigator.onLine) { setMode('OFFLINE'); return; }
    setMode('SYNCING');
    try {
      const response = await fetch(API, {
        headers: { Accept: 'application/vnd.github+json' },
        cache: 'no-store'
      });
      if (!response.ok) throw new Error('GitHub API HTTP ' + response.status);
      const payload = await response.json();
      const records = (payload.workflow_runs || []).map(run => ({
        id: run.id,
        name: run.name || run.workflow_id || 'GitHub Actions',
        status: run.status,
        conclusion: run.conclusion || null,
        startedAt: run.run_started_at || run.created_at,
        updatedAt: run.updated_at,
        url: run.html_url,
        branch: run.head_branch || '',
        commit: (run.head_sha || '').slice(0, 12),
        event: run.event || ''
      }));
      setRuns(records);
      saveCache(records);
      setUpdatedAt(new Date().toISOString());
      setError('');
      setMode('ONLINE');
    } catch (err) {
      setError(String(err?.message || err));
      setMode('OFFLINE');
      setRuns(readCache());
    }
  }, []);

  useEffect(() => {
    sync();
    const timer = window.setInterval(sync, 5 * 60 * 1000);
    const onOnline = () => sync();
    const onOffline = () => { setMode('OFFLINE'); setRuns(readCache()); };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [sync]);

  const label = mode === 'ONLINE' ? 'ONLINE · SYNCED' : mode === 'SYNCING' || mode === 'CONNECTING' ? 'SYNCING' : 'OFFLINE · CACHED';
  return <section className="panel-section" aria-label="GitHub build report sync">
    <div className="section-heading">
      <div><div className="section-kicker">LIVE BUILD REPORT · ONLINE + OFFLINE</div><h2>GitHub Build रिपोर्ट</h2></div>
      <span className="demo-tag">{label}</span>
    </div>
    <p className="demo-note">ऑनलाइन होने पर GitHub Actions से रिपोर्ट हर 5 मिनट में पढ़ी जाती है। ऑफलाइन होने पर आखिरी सेव रिपोर्ट दिखाई जाती है।</p>
    <div className="actions"><button type="button" onClick={sync} disabled={mode === 'SYNCING'}>रिपोर्ट अभी Sync करें</button></div>
    {updatedAt && <p className="demo-note">आखिरी सफल Sync: {formatTime(updatedAt)}</p>}
    {error && <p className="save-error" role="alert">Sync त्रुटि: {error} · सुरक्षित पुरानी रिपोर्ट दिखाई जा रही है।</p>}
    {runs.length === 0 ? <p className="demo-note">अभी कोई सेव रिपोर्ट उपलब्ध नहीं। इंटरनेट जुड़ने पर Sync करें।</p> :
      <div className="planner-list">{runs.map(run => <article className="platform-card" key={run.id} style={{alignItems:'flex-start', marginBottom:10}}>
        <span className="platform-icon">CI</span>
        <div style={{flex:1,minWidth:0}}>
          <strong>{run.name}</strong>
          <small>Run #{run.id} · {run.branch || 'branch उपलब्ध नहीं'} · Commit {run.commit || '—'}</small>
          <b className={'state ' + (run.conclusion === 'success' ? 'complete' : run.conclusion === 'failure' ? 'error' : 'pending')}>{run.status === 'completed' ? (run.conclusion || 'COMPLETED').toUpperCase() : (run.status || 'UNKNOWN').toUpperCase()}</b>
          <small>शुरू: {formatTime(run.startedAt)}</small>
          <small>अपडेट: {formatTime(run.updatedAt)} · अवधि: {elapsed(run.startedAt, run.updatedAt)}</small>
          {run.url && <a href={run.url} target="_blank" rel="noreferrer">GitHub पर पूरा Run देखें</a>}
        </div>
      </article>)}</div>}
  </section>;
}
