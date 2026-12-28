import { useEffect, useState } from 'react';
import { startAIGuruji, attachAIGurujiToWindow } from '../engine/browser-start.js';
import { createStrictLineRunner, createEngineLineExecutor } from '../engine/strict-line-runner.js';
import { safeStorage, STORAGE_KEYS } from './storage.js';

const capabilities = [
  { name: 'Local task engine', status: 'ACTIVE', capacity: '1 local queue', note: 'Registered handlers only' },
  { name: 'Dashboard task tracker', status: 'ACTIVE', capacity: 'Device storage', note: 'Local records; no cloud sync' },
  { name: 'Page 02 receipt storage', status: 'ACTIVE', capacity: 'Local read/write', note: 'Save/read-back verified in app' },
  { name: 'Automatic local backup', status: 'ACTIVE', capacity: '3 snapshots', note: 'Five-minute interval while app runs' },
  { name: 'GitHub CI build/test', status: 'AVAILABLE', capacity: 'On push', note: 'Remote workflow; not a phone background agent' },
  { name: 'Android APK build', status: 'AVAILABLE', capacity: 'CI runner', note: 'Install on phone not verified' },
  { name: 'Gemini Free API', status: 'BLOCKED', capacity: '0 requests', note: 'No secure server-side key configured' },
  { name: 'Offline AI model', status: 'NOT IMPLEMENTED', capacity: '0 inference', note: 'Device benchmark/model integration pending' },
  { name: 'Telegram connector', status: 'NOT CONNECTED', capacity: '0 actions', note: 'Official authorization required' },
  { name: 'WhatsApp connector', status: 'NOT CONNECTED', capacity: '0 actions', note: 'Official authorization required' },
  { name: 'Other external connectors', status: 'NOT VERIFIED', capacity: '0 verified actions', note: 'Tool availability is not the same as an active connection' },
  { name: 'Dropbox file workspace', status: 'AVAILABLE', capacity: 'Search/read/write when connected', note: 'Assigned: master files, reports and backup archive; dashboard sync not verified' },
  { name: 'GitHub repository tools', status: 'ACTIVE', capacity: 'Commit, inspect, CI evidence', note: 'Assigned: source changes, tests and build evidence' },
  { name: 'Files / Library tools', status: 'AVAILABLE', capacity: 'Search/read/materialize', note: 'Assigned: locate and inspect project documents' },
  { name: 'Notion workspace', status: 'AVAILABLE', capacity: 'Search and documentation', note: 'Assigned: knowledge register only when workspace connection is active' },
  { name: 'Canva design tools', status: 'AVAILABLE', capacity: 'Design creation/editing', note: 'Assigned: approved visual assets; no publishing without approval' },
  { name: 'Automation scheduler', status: 'AVAILABLE', capacity: 'Reminders and scheduled checks', note: 'Assigned: reminders and periodic progress checks after schedule setup' },
  { name: 'Vercel deployment tools', status: 'BLOCKED', capacity: '0 verified actions', note: 'Previous access returned 403; access repair required' },
  { name: 'Supabase backend tools', status: 'AVAILABLE', capacity: 'Database/API operations', note: 'Not yet wired into this separate AI Guruji runtime' },
  { name: 'Email/calendar tools', status: 'AVAILABLE', capacity: 'Read/search and calendar lookup', note: 'Information retrieval only; no sending or booking without approval' },
  { name: 'Research/browser tools', status: 'AVAILABLE', capacity: 'Research and page inspection', note: 'Assigned: verify technical documentation and external facts' }
];

const connectorGroups = [
  ['Vercel',299,'Deployment, previews, runtime logs','ACCESS BLOCKED / NOT VERIFIED'],
  ['GitHub',89,'Repository, commits, issues, Actions CI','ACTIVE IN THIS CHAT SESSION'],
  ['Notion',77,'Workspace search and documentation','AVAILABLE IN THIS CHAT SESSION'],
  ['Ads Manager',74,'Ad account and campaign management','AVAILABLE; separate project use only with approval'],
  ['Dropbox',39,'Master files, Paper, backups and file operations','CONNECTED; master Paper read verified'],
  ['Firecrawl',39,'Web research, crawl and page extraction','AVAILABLE IN THIS CHAT SESSION'],
  ['Canva',36,'Design and visual document creation','AVAILABLE IN THIS CHAT SESSION'],
  ['Gmail',34,'Search, read and draft email','AVAILABLE IN THIS CHAT SESSION'],
  ['TinyFish',34,'Browser automation and monitoring','AVAILABLE IN THIS CHAT SESSION'],
  ['Remote Desktop Commander',33,'Authorized remote computer and filesystem','DEVICE ACCESS NOT VERIFIED'],
  ['Dropbox Dash',15,'Connected-workspace search and retrieval','AVAILABLE IN THIS CHAT SESSION'],
  ['Metricool',12,'Social analytics and scheduled content','AVAILABLE; brand scope needs verification'],
  ['Supabase',37,'Database, auth and backend administration','AVAILABLE; NOT WIRED TO AI GURUJI APP'],
  ['Google Calendar',10,'Calendar and availability','AVAILABLE IN THIS CHAT SESSION'],
  ['Plugin Creator',9,'Create and manage custom plugins','AVAILABLE IN THIS CHAT SESSION'],
  ['Cloudflare',8,'Cloudflare resources and documentation','AVAILABLE; ACCOUNT SCOPE NOT VERIFIED'],
  ['Automations',7,'Scheduled reminders and checks','AVAILABLE IN THIS CHAT SESSION'],
  ['Tarot',7,'Tarot readings','AVAILABLE; unrelated to engineering tasks'],
  ['SciSpace',6,'Academic paper search and extraction','AVAILABLE IN THIS CHAT SESSION'],
  ['Plugin Management',6,'Discover and manage app connections','AVAILABLE IN THIS CHAT SESSION'],
  ['Steer Astro',4,'Vedic chart and Panchang tools','AVAILABLE; unrelated to engineering tasks'],
  ['Coder',1,'Website/app/agent build handoff','AVAILABLE IN THIS CHAT SESSION'],
  ['Files / Library',11,'Conversation and Library file search/read','AVAILABLE IN THIS CHAT SESSION'],
  ['User Settings',2,'ChatGPT appearance and personality settings','AVAILABLE IN THIS CHAT SESSION']
];

const assignments = [
  { role: 'इंजन कोऑर्डिनेटर', work: 'स्थानीय task queue, सुरक्षित handler execution और event log', output: 'Engine state + task events' },
  { role: 'टेस्ट और गुणवत्ता', work: 'Page 02 save/read-back, corrupt data, recovery और regression tests', output: 'PASS/FAIL test evidence' },
  { role: 'बिल्ड एजेंट', work: 'GitHub CI, web build, Chromium render और Android APK', output: 'Build run + APK artifact' },
  { role: 'फाइल और रिकॉर्ड', work: 'Dropbox/Library में master tracker, रिपोर्ट और backup व्यवस्था', output: 'File references; sync अभी verify नहीं' },
  { role: 'AI प्रदाता', work: 'Gemini Free server-side connection और offline model benchmark', output: 'अभी BLOCKED / NOT IMPLEMENTED' },
  { role: 'प्लेटफॉर्म कनेक्टर', work: 'Telegram/WhatsApp/Facebook की आधिकारिक authorization और smoke test', output: 'अभी 0 verified actions' }
];

export default function EngineOperations() {
  const [engineStatus, setEngineStatus] = useState('STARTING');
  const [engineInfo, setEngineInfo] = useState('स्थानीय इंजन शुरू हो रहा है…');
  const [snapshot, setSnapshot] = useState(null);
  const [error, setError] = useState('');
  const [strictReport, setStrictReport] = useState(null);

  useEffect(() => {
    let mounted = true;
    let engine;
    startAIGuruji()
      .then(instance => {
        engine = instance;
        attachAIGurujiToWindow(instance);
        if (!mounted) return;
        const snap = instance.snapshot();
        setSnapshot(snap);
        setEngineStatus(snap.running ? 'RUNNING' : 'STOPPED');
        setEngineInfo('इंजन शुरू हुआ और स्थानीय स्टोरेज से स्थिति पढ़ी गई।');
      })
      .catch(err => {
        if (!mounted) return;
        setEngineStatus('ERROR');
        setEngineInfo('इंजन शुरू नहीं हो सका।');
        setError(String(err?.message || err));
      });
    return () => { mounted = false; };
  }, []);

  const runStrictDiagnostic = async () => {
    try {
      const engine = window.__AI_GURUJI_ENGINE__;
      if (!engine) throw new Error('Engine is not available');

      const executeLine = createEngineLineExecutor(engine, async line => {
        if (line === 'storage-status') {
          const status = safeStorage.getStatus();
          return { success: Boolean(status && status.mode), data: status };
        }
        if (line === 'tracker-count') {
          const tracker = safeStorage.readJSON(STORAGE_KEYS.tracker, { tasks: [] }).value;
          if (!tracker || !Array.isArray(tracker.tasks)) throw new Error('Tracker data is invalid');
          return { success: true, data: { taskCount: tracker.tasks.length } };
        }
        if (line === 'receipt-count') {
          const receipts = safeStorage.readJSON('ai-guruji-page-receipts-v1', []).value;
          if (!Array.isArray(receipts)) throw new Error('Receipt data is invalid');
          return { success: true, data: { receiptCount: receipts.length } };
        }
        if (line === 'network-indicator') {
          return { success: true, data: { browserOnline: Boolean(navigator.onLine) } };
        }
        throw new Error('UNREGISTERED_DIAGNOSTIC_LINE');
      });

      const runner = createStrictLineRunner({ executeLine });
      const result = await runner.runLineByLine([
        'storage-status',
        'tracker-count',
        'receipt-count',
        'network-indicator'
      ]);
      setStrictReport(result);
      setSnapshot(engine.snapshot());
      if (result.failed) throw new Error(result.results.at(-1)?.error || 'Strict diagnostic failed');
      setEngineInfo(result.saved
        ? 'चारों जाँचें क्रम से पूरी हुईं और परिणाम स्थानीय स्टोरेज में सेव हुआ।'
        : 'चारों जाँचें पूरी हुईं, लेकिन परिणाम सेव नहीं हुआ: ' + (result.saveError || 'STORAGE_UNAVAILABLE'));
      if (!result.saved) {
        setError('जाँच का परिणाम सेव नहीं हुआ: ' + (result.saveError || 'STORAGE_UNAVAILABLE'));
      } else {
        setError('');
      }
    } catch (err) {
      setError(String(err?.message || err));
    }
  };

  const runDiagnostic = async () => {
    try {
      const engine = window.__AI_GURUJI_ENGINE__;
      if (!engine) throw new Error('Engine is not available');
      engine.registerHandler('dashboard.diagnostic', async () => ({
        storage: safeStorage.getStatus(),
        taskCount: safeStorage.readJSON(STORAGE_KEYS.tracker, { tasks: [] }).value.tasks?.length || 0,
        receiptCount: safeStorage.readJSON('ai-guruji-page-receipts-v1', []).value.length || 0,
        online: navigator.onLine
      }));
      await engine.enqueue({ type: 'dashboard.diagnostic', payload: {}, id: 'dashboard-diagnostic-' + Date.now() });
      const result = await engine.runNext();
      setSnapshot(engine.snapshot());
      if (result?.status !== 'complete') throw new Error(result?.error || 'Diagnostic did not complete');
      setEngineInfo('डायग्नोस्टिक सफल: स्थानीय स्टोरेज, ट्रैकर, रसीद और browser online संकेत पढ़े गए। Browser online संकेत वास्तविक इंटरनेट/API उपलब्धता की पुष्टि नहीं करता।');
      setError('');
    } catch (err) {
      setError(String(err?.message || err));
    }
  };

  return <section className="panel-section" aria-labelledby="engine-heading">
    <div className="section-heading">
      <div><div className="section-kicker">ENGINE CONTROL · TOOL CAPACITY</div><h2 id="engine-heading">AI Guruji इंजन और सक्रिय टूल क्षमता</h2></div>
      <b className={'state ' + (engineStatus === 'RUNNING' ? 'complete' : 'pending')}>{engineStatus}</b>
    </div>
    <p className="demo-note">{engineInfo}</p>
    <div className="approval-grid">
      <div><strong>इंजन</strong><small>{engineStatus}</small></div>
      <div><strong>टास्क रिकॉर्ड</strong><small>{snapshot?.tasks?.length ?? 'लोड हो रहा है'}</small></div>
      <div><strong>इवेंट लॉग</strong><small>{snapshot?.events?.length ?? 'लोड हो रहा है'}</small></div>
      <div><strong>स्टोरेज</strong><small>{safeStorage.getStatus().mode}</small></div>
    </div>
    <button type="button" onClick={runDiagnostic} disabled={engineStatus !== 'RUNNING'}>इंजन डायग्नोस्टिक चलाएँ</button>
    <button type="button" onClick={runStrictDiagnostic} disabled={engineStatus !== 'RUNNING'}>क्रमवार 4 जाँचें चलाएँ</button>
    {strictReport && <div className="demo-note" role="status">
      क्रमवार जाँच: {strictReport.completedLines}/{strictReport.totalLines} सफल ·
      {strictReport.failed ? 'त्रुटि मिली' : 'सभी जाँचें सफल'} ·
      {strictReport.saved ? 'परिणाम सेव' : 'परिणाम सेव नहीं हुआ'}
    </div>}
    {error && <p className="save-error" role="alert">त्रुटि: {error}</p>}
    <h3>काम का विभाजन — किस टूल की क्या जिम्मेदारी</h3>
    <div className="planner-list">
      {assignments.map(item => <article className="platform-card" key={item.role} style={{alignItems:'flex-start',marginBottom:8}}>
        <div style={{flex:1,minWidth:0}}><strong>{item.role}</strong><small>{item.work}</small><small>आउटपुट: {item.output}</small></div>
      </article>)}
    </div>
    <h3>इस ChatGPT सत्र में उपलब्ध टूल-समूह</h3>
    <p className="demo-note">नीचे वास्तविक connector/tool catalog का सत्र-स्तरीय inventory है। ये functions ChatGPT में उपलब्ध हैं; इसका अर्थ यह नहीं कि ये सभी AI Guruji Android app के अंदर या फोन के background में चल रहे हैं। प्रत्येक समूह का उपयोग उसी काम में होगा जिसके लिए वह बनाया गया है।</p>
    <div className="approval-grid">
      <div><strong>कुल समूह</strong><small>{connectorGroups.length}</small></div>
      <div><strong>कुल callable functions</strong><small>{connectorGroups.reduce((sum, item) => sum + item[1], 0)}</small></div>
      <div><strong>Dropbox master record</strong><small>READ VERIFIED</small></div>
      <div><strong>फोन runtime integration</strong><small>अलग से परीक्षण बाकी</small></div>
    </div>
    <div className="planner-list">
      {connectorGroups.map(([name,count,work,status]) => <article className="platform-card" key={name} style={{alignItems:'flex-start',marginBottom:8}}>
        <div style={{flex:1,minWidth:0}}><strong>{name} · {count} functions</strong><small>{work}</small><small>{status}</small></div>
      </article>)}
    </div>
    <h3>टूल / इंजन क्षमता रजिस्टर</h3>
    <p className="demo-note">यह रजिस्टर AI Guruji के लिए उपलब्ध टूल-समूहों का काम-विभाजन दिखाता है। AVAILABLE का अर्थ है कि संबंधित tool मौजूद है; यह फोन में background में चलने या इस ऐप से जुड़ने का प्रमाण नहीं है।</p>
    <div className="planner-list">
      {capabilities.map(item => <article className="platform-card" key={item.name} style={{alignItems:'flex-start',marginBottom:8}}>
        <div style={{flex:1,minWidth:0}}><strong>{item.name}</strong><small>{item.capacity} · {item.note}</small></div>
        <b className={'state ' + (item.status === 'ACTIVE' ? 'complete' : 'pending')}>{item.status}</b>
      </article>)}
    </div>
  </section>;
}
