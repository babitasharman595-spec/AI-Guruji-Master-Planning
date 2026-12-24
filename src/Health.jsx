import React, { useEffect, useState } from 'react';

export default function Health({ storageStatus = 'UNKNOWN', saveStatus = 'UNKNOWN' }) {
  const [online, setOnline] = useState(() => typeof navigator === 'undefined' ? false : navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  const version = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'DEV';
  const rows = [
    ['ऐप संस्करण', version],
    ['Startup', 'RUNNING'],
    ['Storage', storageStatus],
    ['Save', saveStatus],
    ['Internet', online ? 'ONLINE' : 'OFFLINE'],
    ['Telegram', 'NOT LIVE-CHECKED'],
    ['WhatsApp', 'NOT LIVE-CHECKED'],
    ['AI Runtime', 'NOT LIVE-CHECKED']
  ];
  return <section className="panel-section" aria-labelledby="health-heading">
    <div className="section-kicker">DEVICE & APP DIAGNOSTICS</div>
    <h2 id="health-heading">AI Guruji Health</h2>
    <div className="approval-grid">
      {rows.map(([label, value]) => <div key={label}><strong>{label}</strong><small>{value}</small></div>)}
    </div>
    <p className="demo-note">इस बिल्ड में Telegram, WhatsApp और AI Runtime की लाइव कनेक्शन-जाँच उपलब्ध नहीं है। NOT LIVE-CHECKED का अर्थ सेवा OFF या DISCONNECTED होना नहीं है।</p>
  </section>;
}
