# AI Guruji — FREE Gemini API secure setup

## Non-negotiable cost rule
- Use only a Google AI Studio Gemini API project whose plan is visibly **Free**.
- Do not click **Set up billing**, link a Cloud Billing account, add a payment method, prepay, or enable auto-reload.
- No paid API key, paid model fallback, or alternate paid provider is configured in this integration.
- When the free quota/rate limit is reached, the API returns `FREE_QUOTA_EXHAUSTED` and stops.

## Google AI Studio steps (owner action)
1. Open https://aistudio.google.com/app/apikey while signed into the Google account that will own AI Guruji's API key.
2. Create or select a Gemini API key in a project showing the **Free** plan/tier.
3. Do not open or complete any billing setup flow. If the project does not show Free or asks to set up billing to proceed, stop and do not continue.
4. Copy the key once. Do not paste it into ChatGPT, Telegram, GitHub, source code, APK, browser storage, or screenshots.

## Vercel server-side secrets (owner action required)
The deployment must have these server-side environment variables:
- `GEMINI_API_KEY` — the AI Studio key; mark as Encrypted/Sensitive.
- `AI_GURUJI_ACCESS_CODE` — a separate random owner access code of at least 24 characters; mark as Encrypted/Sensitive.
- Optional `GEMINI_MODEL` — defaults to `gemini-3.5-flash-lite`. Do not switch to a paid-only model.

Add them in the AI Guruji Vercel project settings under Settings → Environment Variables. Set Production and Preview only when the corresponding branch/deployment is intended to use the free key. Do not add them to unrelated projects. Redeploy after saving.

## In-app test
1. Open the AI Guruji dashboard.
2. In the Google AI Studio Gemini panel, enter the owner access code (not the Gemini API key).
3. Send a short non-sensitive test prompt.
4. Success must show `CONNECTED · FREE-ONLY POLICY` and a reply.
5. A missing secret shows `SETUP_REQUIRED`; wrong access code shows `OWNER_ACCESS_REQUIRED`; free quota exhaustion shows `FREE_QUOTA_EXHAUSTED`.

## Security and limitations
- Gemini API key is read only by `api/gemini.js` on the server and sent to Google in a request header; it is never returned to the browser.
- The owner access code is entered into the UI only for the current session and is not saved to local storage.
- This access-code gate is a temporary owner gate, not a substitute for full account authentication. Keep the code private and rotate it if shared.
- The app must not claim Gemini is connected until a live request succeeds.
- Vercel project access and secret configuration are not verified by this document. Phone/device runtime testing is also pending.
