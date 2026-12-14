# AIJ-004 — Tags, task manager, and progress tracking

- **Step:** 4 of 7
- **Status:** PARTIAL
- **Progress:** 90%

## Implemented in repository
- Task records include title, status, timestamps, elapsed time, and event history.
- Start/stop timer and status changes are implemented.
- Changing a running task to COMPLETE, ERROR, or NOT STARTED stops its timer and records elapsed time.
- Dashboard calculates task count, completed count, total time, and completion percentage.
- New tasks accept comma-separated tags; task cards display tags; tag filter narrows the list.
- JSON backup export/import preserves task records and tags.
- Restore validates AI Guruji backup identity/version, required task fields, statuses, date/time values, elapsed time, tags/events, unique IDs, and the single-running-timer rule before replacing current data.
- Local storage validation preserves invalid raw data to a timestamped recovery key and displays a warning.

## Automated verification
- **VERIFIED:** GitHub Actions run #33, ID `49286625343`, completed with conclusion `success`.
- Checkout, Node setup, dependency installation, tracker data validation tests, and application build all passed.
- Existing Node tests cover valid/legacy data, duplicate IDs, invalid status/timestamps/elapsed time, malformed events, multiple running timers, backup envelope validation, malformed roots, blank titles, and missing required fields.
- Added a guard and regression assertion rejecting a task that simultaneously has `startedAt` and `endedAt`; those states contradict the app's start/stop timer model.
- **PENDING CI:** new validation and regression test are committed; latest workflow run must pass before marking this change VERIFIED.
- Workflow: https://github.com/babitasharman595-spec/AI-Guruji-Master-Planning/actions/runs/49286625343

## Remaining acceptance checks
- [ ] Real mobile-browser task creation/tag/filter/status/timer/reload test — **BLOCKED:** no authorized browser/device session is connected.
- [ ] Backup export/import file-picker round-trip, including tags — **NOT VERIFIED:** automated schema tests pass, but browser file-picker round-trip has not been executed.
- [ ] Real-browser persistence and visible recovery-warning test — **BLOCKED:** no authorized browser/device session is connected.

## Current next action
Check the CI run triggered by the contradictory-timer guard and regression test. If it passes, record the evidence. Keep real mobile and file-picker acceptance blocked until an authorized AI Guruji-only browser/device session is available. Complete real mobile and file-picker acceptance only when an authorized AI Guruji-only browser/device session is available. Do not mark this ticket COMPLETE based on CI alone.
