import React, { useState } from 'react';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

const read = (name) => { try { return localStorage.getItem(name) || ''; } catch { return ''; } };
const button = { fontSize: 18, padding: '12px 16px', margin: '6px 6px 0 0', borderRadius: 10 };

export default function GuruTermux() {
  const [command, setCommand] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const risky = /\brm\b|\bdd\b|mkfs|curl|wget|chmod|>\s*\//i.test(command);

  async function say(text) {
    setNote(text);
    try { await TextToSpeech.speak({ text, lang: 'hi-IN' }); } catch { /* text stays */ }
  }

  async function plan() {
    const key = read('guruji-gemini-key');
    if (!key) return say('पहले ऊपर Gemini key डालिए।');
    try {
      await TextToSpeech.stop();
      await SpeechRecognition.requestPermissions();
      const result = await SpeechRecognition.start({ language: 'hi-IN', popup: true, partialResults: false });
      const task = result?.matches?.[0];
      if (!task) return say('काम दोबारा बोलिए।');
      setBusy(true);
      setCommand('');
      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          generationConfig: { responseMimeType: 'application/json' },
          contents: [{ parts: [{ text: 'Android Termux के लिए सिर्फ़ अगला एक छोटा कदम दें। कोई फ़ाइल न मिटाएँ। JSON: {"command":"","explain":"आसान हिंदी"}। काम: ' + task + '\nपिछला ब्लूप्रिंट: ' + read('guruji-blueprint').slice(0, 3000) }] }]
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message || response.status);
      const step = JSON.parse(data.candidates[0].content.parts[0].text);
      setCommand(step.command || '');
      await say(step.explain + ' चलाऊँ? हाँ या ना दबाइए।');
    } catch (error) {
      say('कदम नहीं बन पाया: ' + (error?.message || error));
    } finally {
      setBusy(false);
    }
  }

  function run() {
    if (!window.AndroidTermux) return say('Termux सिर्फ़ APK में चलता है।');
    window.AndroidTermux.run('{ ' + command + '\n} >> ~/guruji-log.txt 2>&1');
    setCommand('');
    say('Termux को भेज दिया। नतीजा guruji-log.txt में देखें।');
  }

  return (
    <section style={{ padding: 16, border: '2px solid #333', borderRadius: 14, margin: 16 }}>
      <h2>Termux काम</h2>
      <button style={button} disabled={busy} onClick={plan}>{busy ? 'सोच रहे हैं…' : '🎤 सॉफ़्टवेयर का काम बोलिए'}</button>
      <p>{note}</p>
      {command && <>
        <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', background: '#eee', color: '#111', padding: 10 }}>{command}</pre>
        {risky && <p style={{ color: '#c00' }}>⚠️ यह command फ़ाइल बदल या इंटरनेट से कुछ ला सकती है। समझ न आए तो ना दबाएँ।</p>}
        <button style={button} onClick={run}>✅ हाँ, चलाओ</button>
        <button style={button} onClick={() => { setCommand(''); say('रोक दिया।'); }}>❌ ना</button>
      </>}
    </section>
  );
}
