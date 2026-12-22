import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import VoiceGuru from './VoiceGuru.jsx';
import GuruPhoto from './GuruPhoto.jsx';
import GuruBrain from './GuruBrain.jsx';
import GuruTermux from './GuruTermux.jsx';
import VoiceCommands from './VoiceCommands.jsx';
import './styles.css';

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('AI Guruji render failure:', error, info?.componentStack);
  }

  render() {
    if (this.state.error) {
      const message = String(this.state.error?.message || this.state.error).slice(0, 500);
      return <main style={{ padding: 20, fontFamily: 'sans-serif', color: '#202638' }}>
        <h1>AI Guruji स्क्रीन में त्रुटि</h1>
        <p>ऐप खुला है, लेकिन एक स्क्रीन रेंडर नहीं हो सकी।</p>
        <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', background: '#fff0f0', padding: 12, borderRadius: 8 }}>{message}</pre>
        <p>यह संदेश सहायता के लिए सुरक्षित रखें।</p>
      </main>;
    }
    return this.props.children;
  }
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  document.body.innerHTML = '<main style="padding:20px;font-family:sans-serif"><h1>AI Guruji</h1><p>त्रुटि: HTML में root element नहीं मिला।</p></main>';
} else {
  try {
    createRoot(rootElement).render(<AppErrorBoundary><React.StrictMode><GuruPhoto /><VoiceCommands /><GuruBrain /><GuruTermux /><VoiceGuru /><App /></React.StrictMode></AppErrorBoundary>);
  } catch (error) {
    rootElement.innerHTML = '<main style="padding:20px;font-family:sans-serif"><h1>AI Guruji शुरू नहीं हो सका</h1><pre style="white-space:pre-wrap"></pre></main>';
    rootElement.querySelector('pre').textContent = String(error?.stack || error).slice(0, 1000);
    console.error('AI Guruji startup failure:', error);
  }
}
