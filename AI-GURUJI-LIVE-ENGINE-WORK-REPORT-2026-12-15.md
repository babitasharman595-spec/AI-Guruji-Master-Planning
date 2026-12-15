# AI Guruji — Live Engine & Work Report
Date: 2026-12-15
Scope: AI Guruji only. EarnReferIndia remains separate.
Owner command: COMPLETE → Continue → Next complete project → Complete hundred → 100% complete.
Rule: no skipping; no COMPLETE without evidence; no paid activation without explicit approval.

## Current verified evidence
- Repository: babitasharman595-spec/AI-Guruji-Master-Planning, main.
- Latest GitHub Actions Run #129 (ID 49463906793), commit f03cc13ed49c00cf3cf98cdbb8371fa077d362f8: Web tests/build/headless Chromium render PASSED; Android debug APK assembly PASSED; SHA-256 and artifact upload PASSED.
- APK artifact exists in the successful workflow run. This does not prove installation or runtime on the owner's phone.
- The repo now contains engine/ai-guruji-engine.js, engine/ai-guruji-engine.test.js and engine/browser-start.js. Tests cover registered handler execution, unknown handler blocking, failure capture and MemoryStore restoration.
- IMPORTANT: src/main.jsx and src/App.jsx do not import or call engine/browser-start.js. Therefore this engine bootstrap is not wired into the actual dashboard startup.
- Engine currently supports MemoryStore and LocalStorageStore only. Neither is a durable Android database; LocalStorageStore is browser persistence and can be cleared/evicted.
- No real on-device LLM/runtime, model, online AI provider, search provider, Telegram, WhatsApp, Facebook or cloud sync is connected in the app.
- Health.jsx currently reports Internet from navigator.onLine, but Telegram/WhatsApp/AI Runtime are hard-coded NOT CONNECTED.
- Page 02 PageReceipt currently saves its receipt list via safeStorage (localStorage with in-memory fallback). It does not run a save/read-back acceptance test, nor durable DB migration.
- Current app progress percentage counts only tasks manually marked COMPLETE; it is not project-wide weighted completion.
- Latest successful CI: https://github.com/babitasharman595-spec/AI-Guruji-Master-Planning/actions/runs/49463906793
- P0 issue: https://github.com/babitasharman595-spec/AI-Guruji-Master-Planning/issues/1

## Live status
| Workstream | Status |
|---|---|
| Web app CI | VERIFIED PASS |
| Android debug APK CI | VERIFIED PASS |
| APK installed on phone | NOT VERIFIED |
| Browser/local task engine source | PARTIAL — exists, tests pass in CI |
| Engine connected to app startup | NOT CONNECTED |
| Page 02 acceptance tests | NOT COMPLETE |
| Durable SQLite/Room persistence | NOT IMPLEMENTED |
| Durable outbox/retry/idempotency | NOT IMPLEMENTED |
| Offline LLM inference | NOT IMPLEMENTED |
| Online AI provider | NOT CONNECTED |
| Online internet indicator | Browser navigator.onLine only; actual AI internet route NOT CONNECTED |
| Offline local task operation | PARTIAL — existing tracker/localStorage |
| Telegram / WhatsApp / Facebook | NOT CONNECTED |
| Search provider / cached search | NOT CONNECTED / DESIGN ONLY |
| Multi-device sync | NOT IMPLEMENTED |
| Owner device benchmark | NOT STARTED |
| Overall project completion | NOT CALCULATED — weighted acceptance formula and real-device evidence pending |

## Immediate P0 sequence — do not skip
1. Wire engine bootstrap into app startup and show truthful ENGINE STARTED / STOPPED / ERROR state in Health and dashboard.
2. Add actual engine smoke tests in the app: start, enqueue a safe local task, run approved local handler, read back state after reload.
3. Finish Page 02 save/read-back, corrupt-storage/error-state and recovery tests.
4. Implement durable Android database migration without uninstalling or overwriting existing user records.
5. Implement persistent outbox, event IDs, idempotency, retry/backoff and conflict review.
6. Benchmark target TECNO Android device (RAM/free storage/Android/WebView/thermal/battery) before choosing a small offline model.
7. Add optional LiteRT-LM runtime only after hardware/model compatibility passes.
8. Add online AI provider via secure server-side secret storage; never place API keys in client code or Git.
9. Add online search and dated cache with honest ONLINE vs CACHED labels.
10. Add official Telegram integration; then WhatsApp/Facebook only after required owner sign-in/permissions.
11. Test airplane mode, reconnect, force-stop/restart, low storage, duplicate sync, backup/restore, Hindi task quality, latency, heat and battery.
12. Install APK side-by-side only after package ID/signature checks; never uninstall legacy app.

## 100 core work items + 10+ additional work items
The following is a work allocation register, not a claim that 110 tasks are complete. Every item needs its own status, evidence, owner and deadline in the tracker.

### Core 100
1. Confirm main repo/branch
2. Preserve existing app identity
3. Preserve existing user records
4. Verify current CI run
5. Verify web test result
6. Verify web build result
7. Verify Chromium render
8. Verify Android APK build
9. Verify APK SHA-256
10. Verify artifact upload
11. Inspect engine source
12. Inspect engine tests
13. Inspect browser bootstrap
14. Confirm bootstrap is not wired
15. Wire bootstrap safely
16. Add engine status UI
17. Add engine start action
18. Add engine stop action
19. Add engine error state
20. Add engine event history
21. Add task enqueue UI
22. Add approved local handler registry
23. Add safe task execution test
24. Add unknown-handler blocked test
25. Add handler-failure test
26. Add reload persistence test
27. Add duplicate task ID protection
28. Add task schema validation
29. Add task payload size limit
30. Add task execution timeout
31. Add task cancellation
32. Add pause/resume
33. Add owner approval gate
34. Add audit event IDs
35. Add device identity
36. Add worker identity
37. Add app instance identity
38. Inspect current safeStorage
39. Map existing localStorage keys
40. Create migration plan
41. Add SQLite/Room persistence
42. Add schema versioning
43. Add safe migration transaction
44. Add migration rollback
45. Add legacy data read
46. Add legacy data copy
47. Verify record counts
48. Verify record hashes
49. Add durable outbox
50. Add outbox event UUID
51. Add entity/device/worker IDs
52. Add payload hash
53. Add sequence numbers
54. Add sync state machine
55. Add idempotency keys
56. Add retry/backoff
57. Add network reconnect listener
58. Add duplicate delivery test
59. Add interrupted upload test
60. Add conflict detection
61. Add NEEDS_REVIEW state
62. Add owner conflict resolution
63. Add no-data-loss rule
64. Add offline knowledge store
65. Add SOP import
66. Add SOP version labels
67. Add cache retrieval date
68. Add stale-cache warning
69. Add local keyword search
70. Add Hindi search tests
71. Benchmark target device RAM
72. Benchmark free storage
73. Check Android API level
74. Check WebView version
75. Check CPU capabilities
76. Check GPU/NPU availability
77. Measure cold startup
78. Measure model load time
79. Measure inference latency
80. Measure battery use
81. Measure thermal behavior
82. Select compatible quantized model
83. Verify model license
84. Verify model download integrity
85. Add LiteRT-LM adapter
86. Add model availability state
87. Add offline inference test
88. Add model-unavailable fallback
89. Add route labels
90. Add online AI adapter
91. Store provider key server-side
92. Add online request timeout
93. Add quota/error handling
94. Add online search adapter
95. Add source URL/date capture
96. Add airplane-mode test
97. Add force-stop/restart test
98. Add backup/restore round trip
99. Add 100-question Hindi benchmark
100. Publish weighted evidence-based completion report

### Additional 10+
101. Telegram official bot integration
102. Telegram webhook verification
103. Telegram owner approval controls
104. WhatsApp official API assessment
105. WhatsApp opt-in and template controls
106. Facebook official permissions assessment
107. Multi-device registry
108. Per-worker task isolation
109. Visible agent activity and pause/stop
110. 15-device concurrency test
111. Daily audit export
112. Offline/online status history
113. App update/signature compatibility test
114. Low-storage recovery test
115. Accessibility and low-literacy Hindi review

## Dependencies / owner approvals
- Google AI Studio/Gemini: requires owner to sign in to Google AI Studio and create/authorize an API key or server-side secret. Do not paste key into chat. Paid billing must remain OFF unless separately approved. Google documents API-key setup and server-side secret handling: https://ai.google.dev/gemini-api/docs/get-started and https://ai.google.dev/gemini-api/docs/aistudio-build-mode
- Offline model: requires actual phone benchmark and compatible model download; device RAM/storage not yet verified.
- Telegram/WhatsApp/Facebook: require official account authorization and app permissions.
- Internet: device/browser may show ONLINE, but that does not mean an AI/search service is connected. The app's AI network route is currently NOT CONNECTED.
- No external messages, public posts, paid usage, account permission changes, or deployments were performed in this audit.

## Completion policy
- Report 100% only after all required work items applicable to the agreed launch scope pass their acceptance tests.
- Separate build success from phone installation, engine runtime, model inference, and online provider connectivity.
- Deadline for the full project: NOT SET; set individual deadlines after device benchmark and provider authorization.
