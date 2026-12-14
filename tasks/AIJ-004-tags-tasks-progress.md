# AIJ-004 — Tags, task manager, and progress tracking

- **Step:** 4 of 7
- **Status:** PARTIAL
- **Progress:** 88%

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
- Five Node tests cover valid data, duplicate IDs, invalid status/timestamps/elapsed time, malformed events/multiple running timers, and backup envelope validation.
- Workflow: https://github.com/babitasharman595-spec/AI-Guruji-Master-Planning/actions/runs/49286625343

## Remaining acceptance checks
- [ ] Real mobile-browser task creation/tag/filter/status/timer/reload test — **BLOCKED:** no authorized browser/device session is connected.
- [ ] Backup export/import file-picker round-trip, including tags — **NOT VERIFIED:** automated schema tests pass, but browser file-picker round-trip has not been executed.
- [ ] Real-browser persistence and visible recovery-warning test — **BLOCKED:** no authorized browser/device session is connected.

## Current next action
Continue code-level review and automated coverage where possible. Complete real mobile and file-picker acceptance only when an authorized AI Guruji-only browser/device session is available. Do not mark this ticket COMPLETE based on CI alone.
