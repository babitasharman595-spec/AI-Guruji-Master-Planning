/**
 * AI Guruji Gemini task handler (secure by design).
 * - No API key in source, app bundle or repository.
 * - The app calls a server-side proxy (endpoint) that holds the key in an environment secret.
 * - Direct mode (generativelanguage.googleapis.com) is allowed only when a key provider is injected at runtime.
 * - Every result carries an explicit route label; nothing is marked complete without a real response.
 */
export const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const DIRECT = "https://generativelanguage.googleapis.com/v1beta/models";

export function createGeminiHandler({ endpoint = null, getApiKey = null, model = DEFAULT_MODEL, fetchImpl = globalThis.fetch, timeoutMs = 20000 } = {}) {
  if (!endpoint && !getApiKey) throw new Error("Configure a proxy endpoint or a runtime key provider");
  return async function geminiHandler(payload = {}) {
    const prompt = String(payload.prompt ?? "").trim();
    if (!prompt) throw new Error("prompt is required");
    const body = { contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: payload.maxOutputTokens ?? 512, temperature: payload.temperature ?? 0.2 } };
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      let url, headers = { "Content-Type": "application/json" };
      if (endpoint) { url = endpoint; }
      else { url = `${DIRECT}/${model}:generateContent`; headers["x-goog-api-key"] = await getApiKey(); }
      const res = await fetchImpl(url, { method: "POST", headers, body: JSON.stringify(endpoint ? { model, ...body } : body), signal: ctrl.signal });
      const raw = await res.text();
      if (!res.ok) throw new Error(`GEMINI_HTTP_${res.status}: ${raw.slice(0, 300)}`);
      const data = JSON.parse(raw);
      const text = (data?.candidates?.[0]?.content?.parts ?? []).map(p => p.text ?? "").join("").trim();
      if (!text) throw new Error("GEMINI_EMPTY_RESPONSE");
      return { route: "ONLINE AI", provider: "gemini", model, text, receivedAt: new Date().toISOString() };
    } finally { clearTimeout(timer); }
  };
}
