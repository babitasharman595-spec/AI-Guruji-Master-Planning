import { useState } from "react";

export default function GeminiFreePanel() {
  const [accessCode, setAccessCode] = useState("");
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState("");
  const [status, setStatus] = useState("NOT CONFIGURED");
  const [busy, setBusy] = useState(false);

  async function testGemini(event) {
    event.preventDefault();
    if (!accessCode.trim() || !prompt.trim() || busy) return;
    setBusy(true);
    setReply("");
    setStatus("CONNECTING");
    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-ai-guruji-access-code": accessCode },
        body: JSON.stringify({ prompt: prompt.trim() })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) {
        setStatus(data.code || "CONNECTION_FAILED");
        setReply(data.message || "कनेक्शन पूरा नहीं हुआ।");
      } else {
        setStatus("CONNECTED · FREE-ONLY POLICY");
        setReply(data.reply);
      }
    } catch {
      setStatus("NETWORK_ERROR");
      setReply("सर्वर तक पहुँचा नहीं जा सका। इंटरनेट/डिप्लॉयमेंट जाँचें।");
    } finally {
      setBusy(false);
    }
  }

  return <section className="panel-section" aria-labelledby="gemini-free-title">
    <div className="section-heading">
      <div><div className="section-kicker">ONLINE AI · FREE ONLY</div><h2 id="gemini-free-title">Google AI Studio Gemini</h2></div>
      <span className="demo-tag">PAID BILLING OFF</span>
    </div>
    <p>Gemini API key server पर रहेगी। यहाँ केवल owner access code डालें; इसे इस डिवाइस पर सेव नहीं किया जाएगा। API key/OTP इस पेज पर कभी न डालें।</p>
    <form onSubmit={testGemini} className="gemini-form">
      <label htmlFor="gemini-owner-code">Owner access code</label>
      <input id="gemini-owner-code" type="password" autoComplete="off" value={accessCode} onChange={e => setAccessCode(e.target.value)} placeholder="Server पर सेट किया गया access code" />
      <label htmlFor="gemini-prompt">छोटा टेस्ट संदेश</label>
      <textarea id="gemini-prompt" rows="3" maxLength={4000} value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="नमस्ते गुरुजी, केवल FREE Gemini API टेस्ट करें।" />
      <button type="submit" disabled={busy || !accessCode.trim() || !prompt.trim()}>{busy ? "जाँच जारी…" : "FREE Gemini टेस्ट करें"}</button>
    </form>
    <p className="save-state" role="status">कनेक्शन स्थिति: {status}</p>
    {reply && <pre className="gemini-reply" style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{reply}</pre>}
    <small>Free quota खत्म होने पर अनुरोध बंद होगा। कोई paid model, paid key या automatic billing fallback नहीं।</small>
  </section>;
}
