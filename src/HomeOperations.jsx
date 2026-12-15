export default function HomeOperations({ tasks = [], activeTask = null }) {
  const complete = tasks.filter(task => task.status === 'COMPLETE').length;
  const pending = tasks.filter(task => task.status === 'NOT STARTED').length;
  const errors = tasks.filter(task => task.status === 'ERROR').length;
  const inProgress = tasks.filter(task => task.status === 'IN PROGRESS').length;
  const modules = [
    { icon: '🧠', title: 'AI गुरुजी', sub: 'मुख्य नियंत्रण', status: 'RUNTIME NOT CONNECTED', target: '#health-panel', tone: 'violet' },
    { icon: '📣', title: 'ऐप और चैनल', sub: 'Telegram · WhatsApp · अन्य', status: 'कनेक्शन सत्यापन बाकी', target: '#platforms-panel', tone: 'pink' },
    { icon: '🧰', title: 'सॉफ्टवेयर टूल', sub: 'कनेक्टर और कार्य उपकरण', status: 'जुड़े हुए टूल: सत्यापन बाकी', target: '#platforms-panel', tone: 'blue' },
    { icon: '👥', title: 'टीम और डिवाइस', sub: 'कार्य-विभाजन और डिवाइस मैपिंग', status: 'योजना: 5 साथी · 15 डिवाइस', target: '#team-panel', tone: 'green' },
    { icon: '📒', title: 'मेरा रिकॉर्ड', sub: 'रिपोर्ट · इतिहास · बैकअप', status: 'डिवाइस रिकॉर्ड उपलब्ध', target: '#records-panel', tone: 'yellow' },
    { icon: '🎙️', title: 'आवाज़ से बात', sub: 'बोलकर निर्देश देने का स्थान', status: 'VOICE CONNECTIVITY NOT VERIFIED', target: '#voice-panel', tone: 'violet' }
  ];
  return <section className="home-ops" aria-label="AI Guruji home control dashboard">
    <div className="home-ops-head"><div><div className="section-kicker">LIVE WORKSPACE · OWNER VIEW</div><h2>आज का पूरा कामकाज</h2><p>कौन-सा हिस्सा चल रहा है, क्या जुड़ा है और कहाँ काम बाकी है।</p></div><span className="owner-chip">OWNER</span></div>
    <div className="home-kpis">
      <a href="#tasks-panel"><small>कुल काम</small><strong>{tasks.length}</strong><span>काम की सूची देखें</span></a>
      <a href="#tasks-panel"><small>चल रहे काम</small><strong>{inProgress}</strong><span>{activeTask ? 'टाइमर सक्रिय' : 'कोई सक्रिय टाइमर नहीं'}</span></a>
      <a href="#tasks-panel"><small>बाकी काम</small><strong>{pending}</strong><span>शुरू होना बाकी</span></a>
      <a href="#tasks-panel"><small>पूरे / त्रुटि</small><strong>{complete} / {errors}</strong><span>रिकॉर्ड के अनुसार</span></a>
    </div>
    <div className="home-section-title"><h3>गुरुजी कौन-कौन से ऐप और टूल इस्तेमाल कर रहे हैं?</h3><span>वास्तविक स्थिति</span></div>
    <div className="home-module-grid">
      {modules.map(module => <a className={'home-module ' + module.tone} href={module.target} key={module.title}>
        <span className="home-module-icon">{module.icon}</span><span className="home-module-title">{module.title}</span><small>{module.sub}</small><b>{module.status}</b>
      </a>)}
    </div>
    <div className="home-section-title"><h3>बिजनेस और सोशल चैनल</h3><span>लिंक और कनेक्शन की स्थिति</span></div>
    <div className="home-social-grid">
      <a className="home-social-card whatsapp" href="https://wa.me/919167352633" target="_blank" rel="noreferrer">
        <span>🟢</span><strong>WhatsApp Business</strong><small>Tour and Travels · ग्राहक संदेश</small><b>CHAT LINK ADDED · API NOT CONNECTED</b>
      </a>
      <div className="home-social-card"><span>✈️</span><strong>Telegram</strong><small>AI Guruji का अलग चैनल/बॉट</small><b>LINK REQUIRED · NOT VERIFIED</b></div>
      <div className="home-social-card"><span>📘</span><strong>Facebook Page</strong><small>बिजनेस पेज और मैसेज</small><b>PAGE SETUP PENDING</b></div>
      <div className="home-social-card"><span>📸</span><strong>Instagram</strong><small>बिजनेस प्रोफाइल और पोस्ट</small><b>PROFILE SETUP PENDING</b></div>
    </div>
    <div className="home-section-title"><h3>टीम और मशीनों की स्थिति</h3><span>योजना, लाइव रजिस्टर नहीं</span></div>
    <div className="home-team-strip" id="team-panel">
      <div><strong>5</strong><span>टीम साथी प्रस्तावित</span></div><div><strong>15</strong><span>डिवाइस प्रस्तावित</span></div><div><strong>8 घंटे</strong><span>दैनिक कार्य-योजना</span></div>
      <p>अभी किसी कर्मचारी या डिवाइस का लाइव लॉगिन/मैपिंग सत्यापित नहीं है।</p>
    </div>
    <div className="home-section-title"><h3>आज का काम · अभी का काम · बाकी काम</h3><span>टास्क रिकॉर्ड से</span></div>
    <div className="home-work-row">
      <a href="#tasks-panel"><span>☀️</span><strong>आज का काम</strong><small>{tasks.length} दर्ज</small></a>
      <a href="#tasks-panel"><span>⚡</span><strong>अभी का काम</strong><small>{activeTask ? activeTask.title : 'कोई सक्रिय काम नहीं'}</small></a>
      <a href="#tasks-panel"><span>📋</span><strong>बाकी काम</strong><small>{pending} शुरू नहीं · {inProgress} जारी</small></a>
    </div>
    <div className="home-section-title"><h3>आवाज़ और रिकॉर्ड</h3><span>कंट्रोल शॉर्टकट</span></div>
    <div className="home-shortcuts">
      <a href="#voice-panel" id="voice-panel">🎙️ <span><strong>AI से बात</strong><small>वॉइस फीचर की कनेक्टिविटी अभी प्रमाणित नहीं।</small></span></a>
      <a href="#records-panel">📚 <span><strong>रिपोर्ट और इतिहास</strong><small>काम का समय, टिकट, त्रुटि और बैकअप देखें।</small></span></a>
    </div>
  </section>;
}
