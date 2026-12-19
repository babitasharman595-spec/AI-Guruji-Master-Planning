# TEAM FIGHTER 2.0 — Screen Reader & Analysis Blueprint

Status: DESIGN / NON-PRODUCTION — implementation and device tests pending
Date: 2026-12-19
Repository: AI-Guruji-Master-Planning
Branch: feat/team-fighter-2-screen-reader-blueprint

## Scope and separation
Build an owner-controlled Android companion and web dashboard for reading a user-authorized game screen, extracting visible round/result information, recording evidence, and presenting descriptive statistical analysis. This is an independent AI Guruji feature. Do not connect to EarnReferIndia production tables, functions, credentials, or deployments. Do not alter main, production, schema, RLS, Telegram webhooks, public channels, or existing APK identity.

## Safety boundary
- Screen capture begins only after a clear user action and Android MediaProjection consent. Show a persistent capture indicator and an immediate Stop control.
- Read-only screen interpretation only. No simulated taps, auto-betting, stake sizing, wallet/payment access, loss-chasing, or bypass of app protections.
- Do not capture notifications, passwords, OTPs, private chats, or unrelated apps. Let the user select/confirm the target app and crop/region.
- Predictions are uncertain statistical estimates, never guarantees. Show sample size, method, confidence calibration, and out-of-sample accuracy. Do not recommend money stakes.
- Store only the minimum extracted game data. Provide pause, stop, export, and local-data deletion controls; no silent upload.
- Any future cloud sync, AI provider, Telegram message, public posting, permission change, or production deployment requires separate Owner approval.

## Components
1. Android Capture Controller — explicit MediaProjection session, target app/window guidance, capture indicator, pause/stop.
2. Frame Sampler — user-selected sampling interval; deduplicate unchanged frames; timestamp each frame.
3. OCR / Layout Parser — extract visible round ID, countdown, result number, color, Big/Small, and status text; preserve raw OCR confidence and bounding boxes.
4. Validation Gate — reject incomplete, ambiguous, duplicate, stale, or out-of-order records; ask for user confirmation when confidence is low.
5. Local Event Store — append-only SQLite/Room records; do not overwrite original observations.
6. Analysis Engine — descriptive counts, distributions, streaks, transition tables, and walk-forward evaluation. Never claim that past independent draws determine the next result.
7. Three-Model Review Adapter — optional independent analysis adapters; disabled until approved provider access exists. Compare disagreements; do not treat consensus as proof.
8. Web Dashboard — live session state, parsed events, correction queue, history, analytics, accuracy, error log, and export.
9. Audit Log — record capture start/stop, user approvals, parse decisions, corrections, model versions, sync attempts, and errors.
10. Owner Controls — START_CAPTURE, PAUSE_CAPTURE, RESUME_CAPTURE, STOP_CAPTURE, CONFIRM_RECORD, REJECT_RECORD, EXPORT_LOGS, CLEAR_LOCAL_DATA.

## End-to-end flow
USER_START -> ANDROID_PERMISSION_GRANTED -> CAPTURE_ACTIVE -> FRAME_CAPTURED -> OCR_PARSED -> VALIDATION_PENDING
Validation outcomes:
- ACCEPTED -> EVENT_STORED -> ANALYTICS_UPDATED -> DASHBOARD_REFRESHED
- NEEDS_CONFIRMATION -> OWNER_REVIEW -> ACCEPTED or REJECTED
- DUPLICATE / STALE / LOW_CONFIDENCE -> QUARANTINED with reason
Stop path:
USER_STOP -> CAPTURE_RELEASED -> SESSION_CLOSED -> FINAL_AUDIT_WRITTEN

## Command protocol (local typed commands)
- START_CAPTURE {target_package, sampling_ms, region_id}
- PAUSE_CAPTURE {reason}
- RESUME_CAPTURE {session_id}
- STOP_CAPTURE {session_id}
- CONFIRM_RECORD {event_id, corrected_fields?}
- REJECT_RECORD {event_id, reason}
- GET_STATUS {}
- GET_HISTORY {from, to, limit}
- EXPORT_LOGS {format}
- CLEAR_LOCAL_DATA {confirmation_token}
Every command includes command_id, actor_id, device_id, created_at, schema_version, and idempotency_key. Unknown commands are rejected. All state-changing commands are audited. CLEAR_LOCAL_DATA requires a second explicit confirmation and is local-only.

## Event schema
{
  "event_id": "uuid",
  "session_id": "uuid",
  "round_id": "string|null",
  "observed_at": "ISO-8601",
  "source": "android_screen_capture",
  "raw_text": "string",
  "number": "integer|null",
  "color": "RED|GREEN|VIOLET|UNKNOWN",
  "size": "BIG|SMALL|UNKNOWN",
  "game_status": "OPEN|CLOSED|RESULT|UNKNOWN",
  "ocr_confidence": 0.0,
  "validation_status": "PENDING|ACCEPTED|REJECTED|QUARANTINED",
  "correction_history": [],
  "frame_hash": "sha256",
  "parser_version": "string"
}

## Logging format
Each log entry: timestamp, level, session_id, command_id, event_id, component, action, status, duration_ms, reason_code, and evidence_hash. Never log secrets, full screen frames by default, or unrelated screen text. Debug image retention is opt-in and short-lived.

## Initial implementation gates
1. Audit existing app structure and current branch; preserve current tracker, storage, and APK identity.
2. Add isolated parser and event-schema unit tests using synthetic sample screenshots only.
3. Add Android consent-based capture prototype with visible stop/pause and no tap automation.
4. Add local event log and review queue.
5. Add read-only web dashboard and export.
6. Test permission denial, stop/restart, rotation, app background, OCR errors, duplicate frames, offline operation, and data retention on a real Android device.
7. Only after all tests pass, request Owner approval for any optional backend/AI/Telegram integration.

## Not included / not yet implemented
No Android capture code, OCR model, game-specific parser, analytics engine, web dashboard module, backend integration, AI provider connection, Telegram delivery, or APK has been implemented by this blueprint. A design file or green status is not implementation evidence.
