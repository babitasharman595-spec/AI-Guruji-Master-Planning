import React, { useState } from 'react';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

import { loadMemory, saveMemory, memoryText, parsePlan, applyPlan, actionUrl } from '../engine/guruji-memory.js';

const SYSTEM = 'आप AI गुरुजी हैं। यह AI गुरुजी ऐप (React + Capacitor, काम और समय ट्रैकर) है। "अपडेट करो" जैसे छोटे आदेश को इसी ऐप के काम से जोड़कर समझें; साफ़ न हो तो एक छोटा सवाल पूछें। आसान हिंदी में छोटा, साफ़ जवाब दें। आपके पास इस ऐप की याददाश्त है और आप टूल खोल या खोज सकते हैं। काम की बात खुद याद रखें, बिना पूछे। भेजना, पोस्ट करना, मिटाना या भुगतान आप नहीं करते। जो काम हुआ नहीं, उसे हुआ न कहें। सिर्फ़ JSON दें: {"reply":"","remember":[],"addTasks":[],"doneTasks":[],"open":{"tool":"chrome|youtube|maps|whatsapp|gmail|drive|sheets|facebook|telegram","query":""}}। टूल न चाहिए तो open को null रखें।';
const MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];
const TOOLS = [
  ['WhatsApp', 'https://web.whatsapp.com'], ['Gmail', 'https://mail.google.com'],
  ['Drive', 'https://drive.google.com'], ['Sheets', 'https://sheets.google.com'],
  ['Maps', 'https://maps.google.com'], ['YouTube', 'https://youtube.com'],
  ['Facebook', 'https://facebook.com'], ['Telegram', 'https://web.telegram.org']
];
const style = { fontSize: 16, padding: '10px 14px', margin: '6px 6px 0 0', borderRadius: 10 };
const read = (name) => { try { return localStorage.getItem(name) || ''; } catch { return ''; } };

export default function GuruBrain() {
  const [key, setKey] = useState(() => read('guruji-gemini-key'));
  const [answer, setAnswer] = useState(() => read('guruji-blueprint'));
  const [busy, setBusy] = useState(false);

  async function ask(text, isMeeting = false) {
    if (!key) return setAnswer('पहले अपनी मुफ़्त Gemini key नीचे डालिए।');
    setBusy(true);
    let reply = '';
    try {
      for (const model of MODELS) {
        const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM + '\n' + memoryText(loadMemory(localStorage)) }] },
            generationConfig: { responseMimeType: 'application/json' },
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
    const plan = parsePlan(reply);
    saveMemory(localStorage, applyPlan(loadMemory(localStorage), text, plan));
    reply = plan.reply;
    setAnswer(reply);
    try {
      localStorage.setItem('guruji-blueprint', reply);
      if (isMeeting) localStorage.setItem('guruji-role-meeting', reply);
    } catch { /* stays on screen */ }
    const url = actionUrl(plan.open);
    if (url) window.open(url, '_blank');
    setBusy(false);
    try { await TextToSpeech.speak({ text: reply.replace(/[*#`]/g, '').slice(0, 3500), lang: 'hi-IN' }); } catch { /* text stays */ }
  }

  async function talk() {
    try {
      await TextToSpeech.stop();
      await SpeechRecognition.requestPermissions();
      const result = await SpeechRecognition.start({ language: 'hi-IN', popup: true, partialResults: false });
      if (result?.matches?.[0]) await ask(result.matches[0]);
    } catch (error) {
      setAnswer('आवाज़ शुरू नहीं हुई: ' + (error?.message || error));
    }
  }

  async function meeting() {
    try {
      await TextToSpeech.stop();
      await SpeechRecognition.requestPermissions();
      const result = await SpeechRecognition.start({ language: 'hi-IN', popup: true, partialResults: false });
      const topic = result?.matches?.[0];
      if (!topic) return setAnswer('विषय दोबारा बोलिए।');
      await ask('विषय: ' + topic + '\nतीन भूमिकाओं की छोटी मीटिंग लिखें: डेवलपर, मार्केट सलाहकार, जाँचकर्ता। हर एक बारी से बोले। अंत में फ़ाइनल फ़ैसला, ब्लूप्रिंट, पाइपलाइन और पहला काम दें। आख़िर में हाँ या ना में पूछें कि काम शुरू करें या नहीं।', true);
    } catch (error) {
      setAnswer('आवाज़ शुरू नहीं हुई: ' + (error?.message || error));
    }
  }

  function blueprint() {
    const saved = read('guruji-role-meeting') || read('guruji-meeting');
    if (!saved) return setAnswer('पहले मीटिंग का विषय बोलिए।');
    ask('इस मीटिंग (विषय और सबकी राय) से अंतिम फ़ैसला, ब्लूप्रिंट, क्रमवार पाइपलाइन और पहला काम लिखें: ' + saved);
  }

  return (
    <section style={{ padding: 16 }}>
      <button style={{ ...style, width: '100%', fontSize: 20 }} disabled={busy} onClick={talk}>{busy ? 'गुरुजी सोच रहे हैं…' : '🎙️ गुरुजी से कुछ भी पूछिए'}</button>
      <button style={style} disabled={busy} onClick={meeting}>👥 3 भूमिकाओं की मीटिंग</button>
      <button style={style} disabled={busy} onClick={blueprint}>📋 फ़ाइनल ब्लूप्रिंट बनाओ</button>
      <button style={style} onClick={() => TextToSpeech.stop()}>⏹ चुप</button>
      <p style={{ whiteSpace: 'pre-wrap' }}>{answer}</p>
      <input type="password" style={{ ...style, width: '100%', boxSizing: 'border-box' }} placeholder="Gemini API key (सिर्फ़ इस फ़ोन में)" value={key}
        onChange={(event) => { const value = event.target.value.trim(); setKey(value); try { localStorage.setItem('guruji-gemini-key', value); } catch { /* memory only */ } }} />
      <div>{TOOLS.map(([name, url]) => <button key={name} style={style} onClick={() => window.open(url, '_blank')}>{name}</button>)}</div>
    </section>
  );
}
