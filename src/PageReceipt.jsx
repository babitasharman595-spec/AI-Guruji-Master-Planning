import { useEffect, useState } from 'react';
import { loadPageReceipts, savePageReceipts } from './pageReceiptLogic';
import GitHubReportSync from './GitHubReportSync';

export default function PageReceipt() {
  const [items, setItems] = useState(() => loadPageReceipts().value);
  const [saved, setSaved] = useState('जाँच जारी');
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    try {
      const result = savePageReceipts(items);
      if (!result.ok) throw new Error(result.error || 'Storage unavailable');
      setSaved(result.verified ? (result.mode === 'MEMORY' ? 'मेमोरी सेव + read-back OK' : 'सेव + read-back VERIFIED') : 'सेव की पुष्टि बाकी');
      setSaveError(result.warning || '');
    } catch (error) {
      setSaved('सेव नहीं हुआ');
      setSaveError(String(error?.message || error));
    }
  }, [items]);

  const statusClass = (status) => status === 'COMPLETE' ? 'complete' : status === 'ERROR' ? 'error' : 'pending';
  return <section className="panel-section" aria-labelledby="receipt-heading">
    <div className="section-heading">
      <div><div className="section-kicker">PAGE 02 · PROGRESS RECEIPT</div><h2 id="receipt-heading">पेज प्रगति और त्रुटि रसीद</h2></div>
      <span className="demo-tag">{saved}</span>
    </div>
    <p className="demo-note">हर पेज की पिछली स्थिति और प्रमाण यहाँ दिखेंगे। टेस्ट के बिना COMPLETE नहीं होगा।</p>
    {saveError && <p className="save-error" role="alert">Save error: {saveError}</p>}
    <GitHubReportSync />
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
      <div><strong>अगला अधूरा काम</strong><small>Page 02 का वास्तविक मोबाइल save/read-back और error-state acceptance test</small></div>
      <div><strong>नियम</strong><small>प्रमाण मिलने पर ही GREEN — COMPLETE</small></div>
    </div>
  </section>;
}
