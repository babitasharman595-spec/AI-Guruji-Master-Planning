import { useEffect, useState } from 'react';
import { loadPageReceipts, savePageReceipts, PAGE_RECEIPTS_KEY } from './pageReceiptLogic';
import { durableStorage } from './durableStorage';
import { safeStorage } from './storage';

export default function PageReceipt() {
  const [items, setItems] = useState(() => loadPageReceipts().value);
  const [saved, setSaved] = useState('जाँच जारी');
  const [durableReady, setDurableReady] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const localRaw = safeStorage.getItem(PAGE_RECEIPTS_KEY);
        if (localRaw === null) {
          const durableRaw = await durableStorage.get(PAGE_RECEIPTS_KEY);
          if (durableRaw !== null) {
            const restored = JSON.parse(durableRaw);
            if (Array.isArray(restored) && restored.every(item => item && typeof item.id === 'string' && typeof item.name === 'string' && typeof item.status === 'string' && typeof item.evidence === 'string')) {
              if (active) setItems(restored);
              safeStorage.writeJSON(PAGE_RECEIPTS_KEY, restored);
            }
          }
        }
      } catch {
        if (active) setSaved('स्थायी रिकॉर्ड रिकवरी लंबित');
      } finally {
        if (active) setDurableReady(true);
      }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!durableReady) return;
    try {
      const result = savePageReceipts(items);
      if (!result.ok) throw new Error(result.error || 'Storage unavailable');
      durableStorage.put(PAGE_RECEIPTS_KEY, JSON.stringify(items))
        .then(() => setSaved('डिवाइस + IndexedDB सेव और read-back VERIFIED'))
        .catch(() => setSaved('स्थानीय सेव OK · IndexedDB सेव विफल'));
    } catch {
      setSaved('सेव नहीं हुआ');
    }
  }, [items, durableReady]);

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
      <div><strong>अगला अधूरा काम</strong><small>Page 02 का वास्तविक मोबाइल save/read-back और error-state acceptance test</small></div>
      <div><strong>नियम</strong><small>प्रमाण मिलने पर ही GREEN — COMPLETE</small></div>
    </div>
  </section>;
}
