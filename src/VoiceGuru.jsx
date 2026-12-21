import React, { useState } from 'react';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

const SITES = [
  [/जेमिनी|gemini/i, 'Gemini', 'https://gemini.google.com'],
  [/क्लॉड|क्लाउड|claude/i, 'Claude', 'https://claude.ai'],
  [/यूट्यूब|youtube/i, 'YouTube', 'https://youtube.com'],
  [/क्रोम|गूगल|chrome|google|खोज|सर्च/i, 'Google', 'https://www.google.com/search?q=']
];

export default function VoiceGuru() {
  const [log, setLog] = useState([]);
  const [busy, setBusy] = useState(false);

  async function talk() {
    setBusy(true);
    let heard = '';
    let reply;
    try {
      const perm = await SpeechRecognition.requestPermissions();
      if (perm.speechRecognition !== 'granted') throw new Error('माइक की अनुमति दें');
      const result = await SpeechRecognition.start({ language: 'hi-IN', popup: true, partialResults: false });
      heard = result?.matches?.[0] || '';
      const site = SITES.find(([pattern]) => pattern.test(heard));
      if (!heard) reply = 'आवाज़ समझ नहीं आई, दोबारा बोलिए।';
      else if (site) {
        const url = site[1] === 'Google' ? site[2] + encodeURIComponent(heard) : site[2];
        window.open(url, '_blank');
        reply = site[1] + ' खोल रहा हूँ।';
      } else reply = 'इस काम का रास्ता बताइए: Gemini, Claude, YouTube या Google?';
    } catch (error) {
      reply = 'आवाज़ शुरू नहीं हुई: ' + (error?.message || error);
    }
    setLog((old) => [{ heard, reply }, ...old].slice(0, 10));
    try { await TextToSpeech.speak({ text: reply, lang: 'hi-IN' }); } catch { /* text stays on screen */ }
    setBusy(false);
  }

  return (
    <section style={{ padding: 16 }}>
      <button onClick={talk} disabled={busy} style={{ width: '100%', padding: 18, fontSize: 20, borderRadius: 14 }}>
        {busy ? 'सुन रहा हूँ…' : '🎤 गुरुजी से बोलिए'}
      </button>
      {log.map((item, i) => <p key={i}>{item.heard && <>आप: {item.heard}<br /></>}गुरुजी: {item.reply}</p>)}
    </section>
  );
}
