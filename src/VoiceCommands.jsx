import React, { useState } from 'react';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

export function runCommand(heard, doc = document) {
  const text = heard.trim();
  const added = text.match(/^नया काम\s+(.+)$/);
  if (added) {
    const input = doc.getElementById('new-task');
    if (!input) return 'काम की सूची नहीं मिली।';
    const view = doc.defaultView;
    Object.getOwnPropertyDescriptor(view.HTMLInputElement.prototype, 'value').set.call(input, added[1]);
    input.dispatchEvent(new view.Event('input', { bubbles: true }));
    setTimeout(() => input.form.querySelector('button[type="submit"]').click(), 100);
    return 'नया काम जोड़ रहा हूँ: ' + added[1];
  }
  if (/टाइमर.*(बंद|रोक)/.test(text)) {
    const stop = doc.querySelector('.task-list .task button.stop');
    if (!stop) return 'कोई टाइमर चालू नहीं है।';
    stop.click();
    return 'टाइमर रोक दिया।';
  }
  if (/टाइमर.*(शुरू|चालू)/.test(text)) {
    const name = text.replace(/टाइमर|शुरू|चालू|करो|करें|कर दो/g, '').trim();
    const matches = [...doc.querySelectorAll('.task-list .task')].filter((task) => !name || task.querySelector('h3').textContent.includes(name));
    const task = name ? matches[0] : matches[matches.length - 1];
    const button = task && [...task.querySelectorAll('.actions button')].find((b) => b.textContent === 'टाइमर शुरू करें');
    if (!button || button.disabled) return 'टाइमर शुरू नहीं हुआ। काम का नाम जाँचें या पहले चालू टाइमर बंद करें।';
    button.click();
    return 'टाइमर शुरू किया: ' + task.querySelector('h3').textContent;
  }
  if (/टिकट/.test(text)) {
    const line = [...doc.querySelectorAll('p')].find((p) => p.textContent.startsWith('Ticket स्थिति'));
    return line ? line.textContent : 'टिकट नहीं मिला।';
  }
  if (/डाउनलोड|अपडेट/.test(text)) {
    doc.defaultView.open('https://github.com/babitasharman595-spec/AI-Guruji-Master-Planning/actions/workflows/ai-guruji-build.yml', '_blank');
    return 'डाउनलोड का पेज खोल रहा हूँ।';
  }
  return 'बोलिए: "नया काम" और नाम, "टाइमर शुरू", "टाइमर बंद", "टिकट" या "डाउनलोड"।';
}

export default function VoiceCommands() {
  const [note, setNote] = useState('');

  async function listen() {
    try {
      await TextToSpeech.stop();
      await SpeechRecognition.requestPermissions();
      const result = await SpeechRecognition.start({ language: 'hi-IN', popup: true, partialResults: false });
      const heard = result?.matches?.[0];
      const reply = heard ? runCommand(heard) : 'दोबारा बोलिए।';
      setNote(reply);
      await TextToSpeech.speak({ text: reply, lang: 'hi-IN' });
    } catch (error) {
      setNote('आवाज़ में दिक्कत: ' + (error?.message || error));
    }
  }

  return (
    <section style={{ padding: 16 }}>
      <button style={{ width: '100%', fontSize: 20, padding: 14, borderRadius: 10 }} onClick={listen}>🎤 बोलकर काम और टाइमर चलाएँ</button>
      <p>{note}</p>
    </section>
  );
}
