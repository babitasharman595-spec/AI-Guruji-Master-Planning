# AIJ-004 — Tags, task manager, and progress tracking

- **Step:** 4 of 7
- **Status:** PARTIAL
- **Progress:** 82%

## Implemented in repository
- Task records include title, status, timestamps, elapsed time, and event history.
- Start/stop timer and status changes are implemented.
- **Code fix committed:** changing a running task to COMPLETE, ERROR, or NOT STARTED now stops its timer and records elapsed time, preventing a hidden timer from continuing.
- Dashboard calculates task count, completed count, total time, and completion percentage.
- New tasks accept comma-separated tags.
- Existing task cards display tags.
- Tag filter allows viewing all tasks or tasks matching one tag.
- JSON backup export/import preserves task records and their tags.
- **Code change committed and build VERIFIED:** restore now checks the AI Guruji backup identity/version, required task fields, allowed statuses, date/time values, non-negative elapsed time, tag/event shapes, unique task IDs, and at most one running timer. Invalid files are rejected before replacing the current list.

## Build verification
- **VERIFIED:** Latest timer-fix commit passed GitHub Actions run `49285411497` (run #17), conclusion `success`.
- Job `Install and build AI Guruji`: checkout, Node setup, dependency install, and application build all completed successfully.
- **VERIFIED:** GitHub Actions run 49284927077 — AI Guruji Build Check, run #10, completed with conclusion success.
- Job Install and build AI Guruji completed successfully.
- Checkout, Node setup, dependency installation, and application build all completed successfully.
- This run is associated with the latest tracker commit and confirms the committed tag changes are included in a successful repository build.

## Remaining acceptance checks
- [ ] Test add/tag/filter/status/timer/reload on a real mobile browser. **BLOCKED:** no Desktop Commander test device is connected; no real mobile browser session is available.
- [ ] Test backup export and restore, including tags. **NOT VERIFIED:** code path exists, but no browser file-picker session is available to execute the round trip.
- [ ] Verify persistence read-back and error handling.
- [x] Build verification for backup-validation code: GitHub Actions run `49285680137` (run #22) on the subsequent tracker commit completed successfully; the job checked out the current branch (including backup-validation code), installed dependencies, and built the application successfully.

## Next action
Next: verify the backup-validation commit build, then execute mobile acceptance and backup/restore tests when an authorized browser/device session is connected. Do not mark COMPLETE until these tests pass.