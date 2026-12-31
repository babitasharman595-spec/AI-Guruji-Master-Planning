import React, { useState } from 'react';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

import { cleanMeeting, isOwnPrompt } from './meetingLogic.js';

const AIS = [
  ['Gemini', 'https://gemini.google.com'],
  ['ChatGPT', 'https://chatgpt.com'],
  ['Claude', 'https://claude.ai']
];
const KEY = 'guruji-meeting';
const box = { border: '2px solid #e08a1e', borderRadius: 14, padding: 12, marginBottom: 12 };
const field = { width: '100%', boxSizing: 'border-box', fontSize: 16, padding: 8, marginTop: 8 };
const button = { fontSize: 16, padding: '10px 14px', marginTop: 8, marginRight: 8, borderRadius: 10 };

function load() {
  try { return cleanMeeting(JSON.parse(localStorage.getItem(KEY))); }
  catch { return { topic: '', replies: {} }; }
}

export default function VoiceGuru() {
  const [data, setData] = useState(load);
  const [note, setNote] = useState('');
  const [prompt, setPrompt] = useState('');
  const [query, setQuery] = useState('');

  function save(next) {
    if (isOwnPrompt(next.topic) || Object.values(next.replies).some(isOwnPrompt)) {
      return setNote('यह ऐप का ही प्रश्न है। यहाँ AI का जवाब पेस्ट करें।');
    }
    setData(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); }
    catch { setNote('फ़ोन में सेव नहीं हो सका।'); }
  }

  async function say(text) {
    setNote(text);
    try { await TextToSpeech.speak({ text, lang: 'hi-IN' }); } catch { /* text stays on screen */ }
  }

  async function listen() {
    try {
      const perm = await SpeechRecognition.requestPermissions();
      if (perm.speechRecognition !== 'granted') return say('माइक की अनुमति दें।');
      const result = await SpeechRecognition.start({ language: 'hi-IN', popup: true, partialResults: false });
      const heard = result?.matches?.[0];
      if (!heard) return say('दोबारा बोलिए।');
      save({ topic: heard, replies: {} });
      say('विषय लिख लिया। अब हर बॉक्स से राय लीजिए।');
    } catch (error) {
      say('आवाज़ शुरू नहीं हुई: ' + (error?.message || error));
    }
  }

  const summary = () => 'विषय: ' + data.topic + '\n' +
    AIS.map(([name]) => data.replies[name] ? '\n' + name + ' की राय:\n' + data.replies[name] : '').join('');

  async function copy(text) {
    setPrompt(text);
    try { await navigator.clipboard.writeText(text); return true; }
    catch { setNote('नीचे का लेख दबाकर कॉपी करें।'); return false; }
  }

  async function ask(url) {
    if (!data.topic) return say('पहले विषय बोलिए या लिखिए।');
    const ok = await copy(summary() + '\n\nप्रोजेक्ट: AI गुरुजी ऐप (React + Capacitor, काम और समय ट्रैकर)।\n\nइस मीटिंग में अपनी राय हिंदी में दें: यह काम कैसे होगा? पहले की राय में क्या सुधार हो?');
    if (ok) window.open(url, '_blank');
  }

  return (
    <section style={{ padding: 16 }}>
      <div style={box}>
        <h2>1. AI गुरुजी</h2>
        <textarea style={field} rows={2} placeholder="मीटिंग का विषय" value={data.topic}
          onChange={(e) => save({ ...data, topic: e.target.value })} />
        <button style={button} onClick={listen}>🎤 बोलिए</button>
        <button style={button} onClick={() => say(summary())}>🔊 सब राय सुनाओ</button>
        <button style={button} onClick={async () => {
          if (!data.topic) return say('पहले विषय बोलिए या लिखिए।');
          if (!Object.values(data.replies).some((reply) => reply.trim())) return say('पहले कम से कम एक AI की राय पेस्ट करें।');
          if (await copy(summary() + '\n\nइन रायों के आधार पर सॉफ़्टवेयर का काम चरण-दर-चरण शुरू करें।')) say('काम का सार कॉपी हो गया।');
        }}>▶ सॉफ़्टवेयर का सार</button>
        <p>{note}</p>
      </div>
      {AIS.map(([name, url], i) => (
        <div style={box} key={name}>
          <h2>{i + 2}. {name}</h2>
          <button style={button} onClick={() => ask(url)}>प्रश्न कॉपी करके खोलें</button>
          <textarea style={field} rows={3} placeholder={name + ' का जवाब यहाँ पेस्ट करें'} value={data.replies[name] || ''}
            onChange={(e) => save({ ...data, replies: { ...data.replies, [name]: e.target.value } })} />
        </div>
      ))}
      <div style={box}>
        <h2>🔍 Chrome खोज</h2>
        <input style={field} placeholder="क्या खोजना है" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button style={button} onClick={() => window.open('https://www.google.com/search?q=' + encodeURIComponent(query), '_blank')}>खोजें</button>
      </div>
      {prompt && <textarea style={field} rows={4} readOnly value={prompt} />}
    </section>
  );
}
