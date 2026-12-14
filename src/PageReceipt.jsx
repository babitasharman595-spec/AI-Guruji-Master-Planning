import { useEffect, useState } from 'react';
import { safeStorage } from './storage';

const KEY = 'ai-guruji-page-receipts-v1';
const initial = [
  { id: 'PAGE-01', name: 'मुख्य डैशबोर्ड', status: 'PARTIAL', evidence: 'मौजूदा React/Vite डैशबोर्ड और task tracker repository में मौजूद हैं। Build और मोबाइल टेस्ट बाकी हैं।' },
  { id: 'PAGE-02', name: 'पेज प्रगति रसीद और Error Tracker', status: 'IN PROGRESS', evidence: 'GitHub Actions में npm install और npm run build सफल; वास्तविक मोबाइल UI, save/read-back और acceptance test बाकी हैं।' }
];

export default function PageReceipt() {
  const [items, setItems] = useState(() => {
    return safeStorage.readJSON(KEY, initial, Array.isArray).value;
  });
  const [saved, setSaved] = useState('जाँच जारी');

  useEffect(() => {
    try {
      const result = safeStorage.writeJSON(KEY, items);
      if (!result.ok) throw new Error(result.error || 'Storage unavailable');
      setSaved(result.mode === 'MEMORY' ? 'अस्थायी मेमोरी में सेव' : 'इस डिवाइस में सेव');
    } catch {
      setSaved('सेव नहीं हुआ');
    }
  }, [items]);

  const statusClass = (status) => status === 'COMPLETE' ? 'complete' : status === 'ERROR' ? 'error' : 'pending';
  return <section className="panel-section" aria-labelledby="receipt-heading">
    <div className="section-heading">
      <div><div className="section-kicker">PAGE 02 · PROGRESS RECEIPT</div><h2 id="receipt-heading">पेज प्रगति और त्रुटि रसीद</h2></div>
      <span className="demo-tag">{saved}</span>
    </div>
    <p className="demo-note">हर पेज की पिछली स्थिति और प्रमाण यहाँ दिखेंगे। टेस्ट के बिना COMPLETE नहीं होगा।</p>
    <div className="planner-list">
      {items.map(item => <article className="platform-card" key={item.id} style={{alignItems:'flex-start', marginBottom:10}}>
        <span className="platform-icon">{item.id.slice(-2)}</span>
        <div style={{flex:1,minWidth:0}}>
          <strong>{item.name}</strong>
          <small>{item.id} · {item.evidence}</small>
          <b className={'state ' + statusClass(item.status)}>{item.status}</b>
        </div>
      </article>)}
    </div>
    <div className="approval-grid">
      <div><strong>अगला अधूरा काम</strong><small>Page 02 का save/read-back और error-state acceptance test</small></div>
      <div><strong>नियम</strong><small>प्रमाण मिलने पर ही GREEN — COMPLETE</small></div>
    </div>
  </section>;
}
