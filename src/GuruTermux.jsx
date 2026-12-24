import React, { useRef, useState } from 'react';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

const read = (name) => { try { return localStorage.getItem(name) || ''; } catch { return ''; } };
const button = { fontSize: 18, padding: '12px 16px', margin: '6px 6px 0 0', borderRadius: 10 };

const MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-flash-latest'];
const RULES = 'आप AI गुरुजी हैं और मालिक से दोस्ताना हिंदी बातचीत करते हुए Android Termux पर काम कराते हैं। पिछली बातें याद रखें। एक बार में एक छोटा कदम दें। कोई फ़ाइल न मिटाएँ। सिर्फ़ बात हो या जानकारी चाहिए हो तो command खाली रखें और explain में जवाब या सवाल लिखें। JSON: {"command":"","explain":""}';

// भीड़ या अस्थायी error पर दूसरा मॉडल, फिर थोड़ा रुककर दोबारा
async function askGemini(key, contents) {
  let last = 'जवाब नहीं मिला';
  for (let round = 0; round < 3; round += 1) {
    for (const model of MODELS) {
      try {
        const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({ systemInstruction: { parts: [{ text: RULES }] }, generationConfig: { responseMimeType: 'application/json' }, contents })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error?.message || response.status);
        return JSON.parse(data.candidates[0].content.parts[0].text);
      } catch (error) {
        last = error.message;
      }
    }
    await new Promise((done) => setTimeout(done, 4000 * (round + 1)));
  }
  throw new Error(last);
}

export default function GuruTermux() {
  const history = useRef([]);
  const [typed, setTyped] = useState('');
  const [command, setCommand] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const risky = /\brm\b|\bdd\b|mkfs|curl|wget|chmod|>\s*\//i.test(command);

  async function say(text) {
    setNote(text);
    try { await TextToSpeech.speak({ text, lang: 'hi-IN' }); } catch { /* text stays */ }
  }

  async function send(text) {
    const key = read('guruji-gemini-key');
    if (!key) return say('पहले ऊपर Gemini key डालिए।');
    setBusy(true);
    setCommand('');
    try {
      const contents = [...history.current, { role: 'user', parts: [{ text }] }];
      const step = await askGemini(key, contents);
      history.current = [...contents, { role: 'model', parts: [{ text: JSON.stringify(step) }] }].slice(-20);
      setTyped('');
      setCommand(step.command || '');
      await say(step.explain + (step.command ? ' चलाऊँ? हाँ या ना दबाइए।' : ''));
    } catch (error) {
      say('कदम नहीं बन पाया: ' + error.message);
    } finally {
      setBusy(false);
    }
  }

  async function talk() {
    try {
      await TextToSpeech.stop();
      await SpeechRecognition.requestPermissions();
      const result = await SpeechRecognition.start({ language: 'hi-IN', popup: true, partialResults: false });
      if (result?.matches?.[0]) await send(result.matches[0]);
      else say('दोबारा बोलिए।');
    } catch (error) {
      say('आवाज़ शुरू नहीं हुई: ' + (error?.message || error));
    }
  }

  function run() {
    if (!window.AndroidTermux) return say('Termux सिर्फ़ APK में चलता है।');
    window.AndroidTermux.run('{ ' + command + '\n} >> ~/guruji-log.txt 2>&1');
    setCommand('');
    history.current.push({ role: 'user', parts: [{ text: 'मैंने command चलाने भेज दी: ' + command }] }, { role: 'model', parts: [{ text: 'नतीजा बताइए।' }] });
    say('Termux को भेज दिया। नतीजा guruji-log.txt में देखकर मुझे बताइए, फिर अगला कदम दूँगा।');
  }

  return (
    <section style={{ padding: 16, border: '2px solid #333', borderRadius: 14, margin: 16 }}>
      <h2>Termux काम</h2>
      <button style={button} disabled={busy} onClick={talk}>{busy ? 'सोच रहे हैं…' : '🎤 गुरुजी से बोलिए'}</button>
      <textarea style={{ width: '100%', boxSizing: 'border-box', fontSize: 16, marginTop: 8 }} rows={3} placeholder="या यहाँ लिखें / Termux का नतीजा चिपकाएँ" value={typed} onChange={(event) => setTyped(event.target.value)} />
      <button style={button} disabled={busy || !typed.trim()} onClick={() => send(typed.trim())}>भेजें</button>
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
