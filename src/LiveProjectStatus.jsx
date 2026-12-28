import { useEffect, useState } from 'react';

const REPO = 'babitasharman595-spec/AI-Guruji-Master-Planning';
const API = 'https://api.github.com/repos/' + REPO;
const stamp = value => value ? new Date(value).toLocaleString('hi-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'उपलब्ध नहीं';

export default function LiveProjectStatus() {
  const [data, setData] = useState({ state: 'LOADING', issue: null, run: null, synced: null, error: '' });
  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const headers = { Accept: 'application/vnd.github+json' };
        const [issueRes, runsRes] = await Promise.all([
          fetch(API + '/issues/1', { headers, cache: 'no-store' }),
          fetch(API + '/actions/runs?per_page=1', { headers, cache: 'no-store' })
        ]);
        if (!issueRes.ok || !runsRes.ok) throw new Error('GitHub से लाइव स्थिति नहीं मिली (' + issueRes.status + '/' + runsRes.status + ')');
        const [issue, runs] = await Promise.all([issueRes.json(), runsRes.json()]);
        if (alive) setData({ state: 'LIVE', issue, run: runs.workflow_runs?.[0] || null, synced: new Date().toISOString(), error: '' });
      } catch (error) {
        if (alive) setData(prev => ({ ...prev, state: 'ERROR', error: error.message || 'Sync असफल' }));
      }
    };
    load();
    const timer = window.setInterval(load, 60000);
    return () => { alive = false; window.clearInterval(timer); };
  }, []);
  const run = data.run;
  const runState = !run ? 'RUN NOT FOUND' : run.status !== 'completed' ? 'RUNNING' : String(run.conclusion || 'COMPLETED').toUpperCase();
  const runTone = !run ? 'muted' : run.status !== 'completed' ? 'working' : run.conclusion === 'success' ? 'good' : 'bad';
  return <section className="live-project-card" aria-live="polite">
    <div className="live-project-head"><div><span className="section-kicker">LIVE PROJECT PROOF</span><h2>AI Guruji — वास्तविक काम की स्थिति</h2></div><span className={'live-sync ' + (data.state === 'LIVE' ? 'good' : 'muted')}>{data.state === 'LIVE' ? 'LIVE SYNC' : data.state}</span></div>
    <div className="live-project-kpis">
      <div><small>मुख्य कार्य टिकट</small><strong>{data.issue ? String(data.issue.state).toUpperCase() : 'जाँच जारी'}</strong><span>{data.issue?.title || 'GitHub issue #1'}</span></div>
      <div><small>नवीनतम Build</small><strong className={runTone}>{runState}</strong><span>{run?.name || 'GitHub Actions'}</span></div>
    </div>
    <div className="live-project-detail"><span>Build समय: {stamp(run?.updated_at || run?.created_at)}</span><span>आखिरी Sync: {stamp(data.synced)}</span></div>
    {data.error && <p className="live-project-error">लाइव Sync उपलब्ध नहीं: {data.error} · पिछली स्थिति को वर्तमान न मानें।</p>}
    <div className="live-project-links"><a href={'https://github.com/' + REPO + '/issues/1'} target="_blank" rel="noreferrer">कार्य टिकट का प्रमाण ↗</a><a href={run?.html_url || 'https://github.com/' + REPO + '/actions'} target="_blank" rel="noreferrer">Build का प्रमाण ↗</a></div>
    <p className="live-project-note">यह GitHub से पढ़ी गई स्थिति है। टाइमर चलना अपने-आप में इंजीनियरिंग प्रगति या COMPLETE होने का प्रमाण नहीं है।</p>
  </section>;
}
