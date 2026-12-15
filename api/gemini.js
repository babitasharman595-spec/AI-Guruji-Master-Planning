const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const MAX_INPUT_CHARS = 4000;

function send(res, status, body) {
  res.status(status).setHeader("Cache-Control", "no-store").json(body);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { ok: false, code: "METHOD_NOT_ALLOWED" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  const accessCode = process.env.AI_GURUJI_ACCESS_CODE;
  if (!apiKey || !accessCode) {
    return send(res, 503, { ok: false, code: "SETUP_REQUIRED", message: "Owner-only server secrets are not configured." });
  }

  const suppliedCode = req.headers["x-ai-guruji-access-code"];
  if (typeof suppliedCode !== "string" || suppliedCode.length < 12 || suppliedCode !== accessCode) {
    return send(res, 401, { ok: false, code: "OWNER_ACCESS_REQUIRED" });
  }

  const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
  if (!prompt || prompt.length > MAX_INPUT_CHARS) {
    return send(res, 400, { ok: false, code: "INVALID_PROMPT", message: "Prompt must contain 1–4000 characters." });
  }

  try {
    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 700 }
        })
      }
    );

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      if (upstream.status === 429) {
        return send(res, 429, { ok: false, code: "FREE_QUOTA_EXHAUSTED", message: "Free quota/rate limit reached. No paid fallback will be used." });
      }
      if (upstream.status === 401 || upstream.status === 403) {
        return send(res, 502, { ok: false, code: "GEMINI_KEY_REJECTED", message: "Gemini key or project permission was rejected. Check AI Studio key/project status." });
      }
      return send(res, 502, { ok: false, code: "GEMINI_UPSTREAM_ERROR", message: "Gemini service returned an error.", upstreamStatus: upstream.status });
    }

    const reply = (data.candidates?.[0]?.content?.parts || [])
      .map(part => typeof part.text === "string" ? part.text : "")
      .join("")
      .trim();
    if (!reply) return send(res, 502, { ok: false, code: "EMPTY_GEMINI_RESPONSE" });

    return send(res, 200, { ok: true, provider: "Google AI Studio Gemini", tierPolicy: "FREE_ONLY_NO_PAID_FALLBACK", model: MODEL, reply });
  } catch {
    return send(res, 502, { ok: false, code: "NETWORK_ERROR", message: "Gemini could not be reached. Check the server connection and try later." });
  }
}
