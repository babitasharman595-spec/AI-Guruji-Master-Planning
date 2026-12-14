# AI Guruji — Final Work Allocation, ETA & Checkpoint Plan
Date: 2026-12-14
Project: AI Guruji / ArunDIA
Repository: babitasharman595-spec/AI-Guruji-Master-Planning
Status: PROPOSED WORK ORDERS — NOT YET ASSIGNED TO NAMED PEOPLE
Deadline: NOT SET; estimates below are working-day estimates after prerequisites are available.
Scope isolation: AI Guruji only. EarnReferIndia accounts, code, connectors, and automations are excluded.

## 1. Current verified baseline
- Web tests/build and headless Chromium render passed in GitHub Actions Run #102.
- Android APK build failed in Run #102 because Maven Central returned HTTP 429 while Gradle fetched dependencies; APK hash/upload steps were skipped.
- App currently has local task tracking, app-runtime timers, safeStorage, backup/restore UI, and a Health/status panel.
- No durable SQLite/Room database, sync outbox, offline LLM runtime, online AI provider, market-search connector, Telegram API client, WhatsApp/Facebook connector, or persistent autonomous device agent is verified in source.
- Current app timer supports 5/15/30-minute triggers and Manual/Auto selection per previous source audit; it depends on app runtime. Android background continuation, force-stop survival, and offline agent operation are NOT VERIFIED.
- Workforce plan specifies five office workers, 15 devices (three provisionally per worker), eight hours/day, seven training days, then a 15-day initial work period. No actual worker identities/accounts or device fleet are registered.

## 2. Proposed technical work orders and estimates
These are role slots, not named staff assignments. Work may overlap only after dependencies are satisfied.

| ID | Proposed role / owner | Work assigned | Estimated effort | Dependency | Current status |
|---|---|---|---|---|---|
| T01 | W01 — Project coordinator | Maintain master tracker, requirements, owner approvals, daily checkpoint and handover | 0.5–1 working day to establish; then 30 min/day | None | PARTIAL; documentation exists |
| T02 | W02 — Android/native engineer | Stabilize Gradle build; add persistent SQLite/Room-backed storage and safe migration | 3–5 working days | Reproducible Android build; source review | NOT STARTED |
| T03 | W03 — Offline engine engineer | Durable outbox, retry/backoff, idempotency, conflict review, local SOP cache; benchmark LiteRT-LM | 4–7 working days | T02; actual phone/device benchmark | NOT STARTED |
| T04 | W04 — Connector/integration engineer | Online AI/search adapter and Telegram connector; later WhatsApp/Facebook only through approved official APIs | 3–5 working days for first approved provider + Telegram; 2–4 additional days per further connector | Provider selection, secure credentials, app permissions, test account | BLOCKED / NOT CONNECTED |
| T05 | W05 — QA/release engineer | Unit/integration tests, offline/online tests, backup/restore, permissions, APK release verification | 2–4 working days | T02–T04 implementation available | NOT STARTED |
| T06 | W01 + W05 | Five worker accounts, 15 device registry, role isolation, visible agent pause/stop and audit records | 2–4 working days | Database and permission model | DOCUMENTED ONLY |
| T07 | W02 + W03 + W05 | Android background worker/scheduler, battery/thermal constraints and recovery tests | 2–4 working days | Device agent implementation; physical devices | NOT STARTED |

## 3. Milestone forecast
- M0 Build stability: 0.5–1 working day estimate; current blocker is Maven Central HTTP 429.
- M1 Durable local records and migration: 3–5 working days after M0.
- M2 Offline queue, local SOP/cache and deterministic fallback: 2–3 working days after M1.
- M3 Optional on-device LLM benchmark and adapter: 2–4 working days after device compatibility check; may be omitted on unsupported hardware.
- M4 First online AI/search provider + Telegram: 3–5 working days after provider approval and secure access.
- M5 Worker/device registry and controls: 2–4 working days after M1.
- M6 Full QA, APK, phone installation and recovery: 2–4 working days after M2–M5.
- Planning total: roughly 12–22 working days with parallel work and prerequisites ready; calendar time can be longer due to provider access, device testing, rate limits, and approvals. This is an estimate, not a delivery promise.

## 4. Human workforce allocation (five workers / 15 devices)
Provisional mapping only:
- W01: coordinator, reporting, owner-approved intake; D01–D03.
- W02: Android/native implementation; D04–D06.
- W03: offline workflows, local model and knowledge cache; D07–D09.
- W04: approved online research and connector testing; D10–D12.
- W05: QA, test evidence, release checklist and reports; D13–D15.
No real worker is named or assigned yet. Do not create accounts or collect personal data until owner confirms the actual people and lawful work terms. Three devices per role is a planning allocation, not a live device assignment.

## 5. Checkpoint and timer plan
- In-app trigger choices previously implemented: 5, 15, or 30 minutes; Manual/Auto; start/stop; history and Speed-Gap.
- Recommended initial review interval: 30 minutes while the app is open, to reduce unnecessary battery use. Use 5 minutes only during active debugging; 15 minutes during a focused test.
- The in-app timer is not a verified Android background scheduler. It cannot guarantee continued work when the app is suspended, force-stopped, the phone sleeps, or power is lost.
- Offline continuity requires durable local database + outbox + preloaded SOP/model. Cloud AI, live market search, and external connectors cannot run offline.
- A separate daily ChatGPT progress-review reminder may report the tracker status, but it is not a worker process and does not keep the phone/app running.

## 6. Approval and safety gates
- Owner approval remains required before paid services, purchases, external account creation, public posting, external messages, access changes, deployments, or destructive edits.
- Secrets stay in secure secret storage; never commit them or paste them into chat.
- Auto mode may automatically perform only low-risk, reversible, local tasks from approved work orders. External side effects remain approval-gated.
- Worker accounts must be individual; no shared passwords, hidden monitoring, or personal-device surveillance.
- Preserve the legacy app and its data; do not uninstall it as part of testing.

## 7. Final status
- Work allocation and estimates: DOCUMENTED.
- Named human assignments: NOT SET.
- 15 devices enrolled: NOT VERIFIED.
- App trigger timer: IMPLEMENTED IN SOURCE, actual Android behavior PARTIAL / NOT VERIFIED.
- Background offline execution: NOT VERIFIED.
- Autonomous multi-device agents: NOT IMPLEMENTED.
- Deadline: NOT SET.
- Overall project: IN PROGRESS; not 100% complete.
