import React, { useState } from 'react';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

const MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];
const TOOLS = [
  ['WhatsApp', 'https://web.whatsapp.com'], ['Gmail', 'https://mail.google.com'],
  ['Drive', 'https://drive.google.com'], ['Sheets', 'https://sheets.google.com'],
  ['Maps', 'https://maps.google.com'], ['YouTube', 'https://youtube.com'],
  ['Facebook', 'https://facebook.com'], ['Telegram', 'https://web.telegram.org']
];
const style = { fontSize: 16, padding: '10px 14px', margin: '6px 6px 0 0', borderRadius: 10 };
const read = (name) => { try { return localStorage.getItem(name) || ''; } catch { return ''; } };

const VOICES = { 'डेवलपर': { pitch: 0.7, rate: 0.95 }, 'सलाहकार': { pitch: 1.3, rate: 1.05 }, 'जाँचकर्ता': { pitch: 1.0, rate: 0.85 } };
let speakRun = 0;

async function stopSpeaking() {
  speakRun += 1;
  await TextToSpeech.stop();
}

async function speakRoles(text) {
  const run = ++speakRun;
  let voice = {};
  for (const line of text.replace(/[*#`]/g, '').slice(0, 3500).split('\n')) {
    const role = Object.keys(VOICES).find((name) => line.trim().startsWith(name + ':'));
    if (role) voice = VOICES[role];
    if (run !== speakRun) return;
    if (line.trim()) await TextToSpeech.speak({ text: line, lang: 'hi-IN', ...voice });
  }
}

export default function GuruBrain() {
  const [key, setKey] = useState(() => read('guruji-gemini-key'));
  const [answer, setAnswer] = useState(() => read('guruji-blueprint'));
  const [busy, setBusy] = useState(false);

  async function ask(text) {
    if (!key) return setAnswer('पहले अपनी मुफ़्त Gemini key नीचे डालिए।');
    setBusy(true);
    let reply = '';
    try {
      for (const model of MODELS) {
        const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: 'आप AI गुरुजी हैं। आसान हिंदी में छोटा, साफ़ जवाब दें। जो पक्का न हो, वह साफ़ बताएँ।' }] },
            contents: [{ parts: [{ text }] }]
          })
        });
        const data = await response.json();
        reply = data.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('') || '';
        if (reply) break;
        reply = 'जवाब नहीं मिला: ' + (data.error?.message || response.status);
      }
    } catch (error) {
      reply = 'इंटरनेट या सेवा में दिक्कत: ' + error.message;
    }
    setAnswer(reply);
    try { localStorage.setItem('guruji-blueprint', reply); } catch { /* stays on screen */ }
    setBusy(false);
    try { await speakRoles(reply); } catch { /* text stays */ }
  }

  async function talk() {
    try {
      await stopSpeaking();
      await SpeechRecognition.requestPermissions();
      const result = await SpeechRecognition.start({ language: 'hi-IN', popup: true, partialResults: false });
      if (result?.matches?.[0]) await ask(result.matches[0]);
    } catch (error) {
      setAnswer('आवाज़ शुरू नहीं हुई: ' + (error?.message || error));
    }
  }

  async function meeting() {
    try {
      await stopSpeaking();
      await SpeechRecognition.requestPermissions();
      const result = await SpeechRecognition.start({ language: 'hi-IN', popup: true, partialResults: false });
      const topic = result?.matches?.[0];
      if (!topic) return setAnswer('विषय दोबारा बोलिए।');
      await ask('विषय: ' + topic + '\nतीन भूमिकाओं की छोटी मीटिंग लिखें: डेवलपर, मार्केट सलाहकार, जाँचकर्ता। हर एक बारी से बोले। हर बोलने वाली पंक्ति "डेवलपर:", "सलाहकार:" या "जाँचकर्ता:" से शुरू करें। अंत में फ़ाइनल फ़ैसला, ब्लूप्रिंट, पाइपलाइन और पहला काम दें। आख़िर में हाँ या ना में पूछें कि काम शुरू करें या नहीं।');
    } catch (error) {
      setAnswer('आवाज़ शुरू नहीं हुई: ' + (error?.message || error));
    }
  }

  function blueprint() {
    const saved = read('guruji-meeting');
    if (!saved) return setAnswer('पहले मीटिंग का विषय बोलिए।');
    ask('इस मीटिंग (विषय और सबकी राय) से अंतिम फ़ैसला, ब्लूप्रिंट, क्रमवार पाइपलाइन और पहला काम लिखें: ' + saved);
  }

  return (
    <section style={{ padding: 16 }}>
      <button style={{ ...style, width: '100%', fontSize: 20 }} disabled={busy} onClick={talk}>{busy ? 'गुरुजी सोच रहे हैं…' : '🎙️ गुरुजी से कुछ भी पूछिए'}</button>
      <button style={style} disabled={busy} onClick={meeting}>👥 3 भूमिकाओं की मीटिंग</button>
      <button style={style} disabled={busy} onClick={blueprint}>📋 फ़ाइनल ब्लूप्रिंट बनाओ</button>
      <button style={style} onClick={() => stopSpeaking()}>⏹ चुप</button>
      <p style={{ whiteSpace: 'pre-wrap' }}>{answer}</p>
      <input type="password" style={{ ...style, width: '100%', boxSizing: 'border-box' }} placeholder="Gemini API key (सिर्फ़ इस फ़ोन में)" value={key}
        onChange={(event) => { const value = event.target.value.trim(); setKey(value); try { localStorage.setItem('guruji-gemini-key', value); } catch { /* memory only */ } }} />
      <div>{TOOLS.map(([name, url]) => <button key={name} style={style} onClick={() => window.open(url, '_blank')}>{name}</button>)}</div>
    </section>
  );
}
