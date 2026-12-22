import React, { useState } from 'react';

const KEY = 'guruji-photo';
const DEFAULT_PHOTO = 'https://www.dropbox.com/scl/fi/r9kt1q69r85mefwrl13ex/AI_Guruji_DP.png?rlkey=fr1mzzisjqyadz2mqqhvcgdls&raw=1';
const DAYS = [
  ['रविवार', '#e53935'], ['सोमवार', '#1e88e5'], ['मंगलवार', '#fb8c00'], ['बुधवार', '#43a047'],
  ['गुरुवार', '#fdd835'], ['शुक्रवार', '#d81b60'], ['शनिवार', '#8e24aa']
];

export default function GuruPhoto() {
  const [photo, setPhoto] = useState(() => {
    try { return localStorage.getItem(KEY) || DEFAULT_PHOTO; } catch { return DEFAULT_PHOTO; }
  });
  const [note, setNote] = useState('');
  const [day, color] = DAYS[new Date().getDay()];

  function choose(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const scale = Math.min(1, 600 / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL('image/png');
      URL.revokeObjectURL(url);
      setPhoto(data);
      try { localStorage.setItem(KEY, data); setNote(''); }
      catch { setNote('फ़ोटो सेव नहीं हुई, छोटी फ़ोटो चुनें।'); }
    };
    image.onerror = () => { URL.revokeObjectURL(url); setNote('यह फ़ोटो नहीं खुली।'); };
    image.src = url;
  }

  return (
    <header style={{ background: color, textAlign: 'center', padding: 20 }}>
      <div style={{ width: 180, height: 180, margin: '0 auto', borderRadius: '50%', border: '6px solid #fff', background: color, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80 }}>
        {photo ? <img src={photo} alt="AI गुरुजी" onError={() => setPhoto('')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '🙏'}
      </div>
      <p style={{ margin: 10, display: 'inline-block', padding: '6px 14px', borderRadius: 10, background: '#fff', color: '#222' }}>AI गुरुजी · {day}</p>
      <label style={{ display: 'block' }}>
        <span style={{ display: 'inline-block', padding: '10px 14px', borderRadius: 10, background: '#fff', color: '#222' }}>{photo ? 'फ़ोटो बदलें' : 'गुरुजी की फ़ोटो चुनें'}</span>
        <input type="file" accept="image/*" onChange={choose} style={{ display: 'none' }} />
      </label>
      {note && <p style={{ background: '#fff', color: '#222' }}>{note}</p>}
    </header>
  );
}
