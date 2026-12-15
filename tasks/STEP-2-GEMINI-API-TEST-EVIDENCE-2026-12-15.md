# STEP-2 — Gemini API live test evidence
Ticket: #t-v1 / TKT-AI_GURUJI-STEP2-001
Date: 2026-12-15
Route: Google AI Studio (Gemini) connector via Zapier (not from inside the app)

## Attempt 1 (FAILED)
Model: gemini-2.5-flash, apiVersion v1beta
Exact error: This model models/gemini-2.5-flash is no longer available to new users. Please update your code to use models/gemini-3.5-flash-lite for the latest features and improvements.

## Attempt 2 (PASSED)
Model: gemini-3.5-flash-lite, apiVersion v1beta, temperature 0, maxOutputTokens 50
Prompt: AI Guruji Step-2 API test. Reply with exactly one line: GEMINI_API_OK 2026-12-15
Actual response: GEMINI_API_OK 2026-12-15
error: null

## What this proves / does not prove
- PROVES: a real Gemini API request returned a real response today.
- DOES NOT PROVE: in-app Gemini call, Step-1 details, or the Step-2 planning output (02_ai_studio_prompt.md still EMPTY).
- Step-3 stays BLOCKED until Step-1 details and the Step-2 planning output exist.
