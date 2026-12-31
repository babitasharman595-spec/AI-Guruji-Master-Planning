import React, { useState } from 'react';
import { registerPlugin } from '@capacitor/core';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { parseCommand } from './phoneCommands.js';

const Guru = registerPlugin('GuruControl');

export default function PhoneControl() {
  const [note, setNote] = useState('उदाहरण: YouTube खोलो फिर नीचे करो');
  async function run() {
    try {
      await SpeechRecognition.requestPermissions();
      const heard = (await SpeechRecognition.start({ language: 'hi-IN', popup: true }))?.matches?.[0];
      const { steps, error } = parseCommand(heard || '');
      if (error) return setNote(error);
      await Guru.run({ steps });
      setNote('आदेश भेजा: ' + heard);
    } catch (e) { setNote(e.message || String(e)); }
  }
  return (
    <section style={{ padding: 16 }}>
      <h2>फ़ोन कंट्रोल</h2>
      <button onClick={run}>🎤 आदेश बोलिए</button>
      <button onClick={() => Guru.settings().catch((e) => setNote(e.message))}>अनुमति चालू करें</button>
      <button onClick={() => Guru.stop().catch((e) => setNote(e.message))}>⏹ रोकें</button>
      <p>{note}</p>
    </section>
  );
}
