# AI Guruji — 15-Device Auto Coordinator Blueprint

Status: DESIGN ONLY — NOT IMPLEMENTED / NOT TESTED
Date: 2026-12-14
Deadline: NOT SET
Depends on: WORKFORCE-15-DEVICE-PLAN.md
No production deployment or paid service is authorized by this document.

## Purpose
Coordinate five office workers and fifteen work devices (three provisionally assigned to each worker), with visible task ownership, safe automation, and online/offline continuity.

## Logical components
1. Owner Control Panel: approves work orders, permissions, device enrollment, public publishing, and sensitive changes.
2. Work Coordinator: selects an eligible worker/device based on skills, availability, assignment, and task permissions.
3. Device Agent: runs only approved local steps; exposes visible status and pause/stop controls.
4. Local Queue: stores assigned tasks and event records while offline.
5. Sync Service: synchronizes queued events idempotently when connectivity returns; detects conflicts rather than silently overwriting.
6. Audit Log: records actor, device, task, action, timestamp, result, and approval reference.

## Device identity and assignment
- Use stable generated device IDs such as D01–D15; do not use phone numbers, IMEI, advertising IDs, or personal account IDs as identifiers.
- Proposed mapping: Worker W01 -> D01–D03; W02 -> D04–D06; W03 -> D07–D09; W04 -> D10–D12; W05 -> D13–D15.
- Device enrollment requires owner approval and a one-time secure pairing flow.
- A device can be reassigned only after owner approval, local data clearance, and access revocation for the prior worker.

## Work-order lifecycle
DRAFT -> OWNER_APPROVED -> ASSIGNED -> IN_PROGRESS -> QA_PENDING -> COMPLETE
Alternative terminal/intermediate states: BLOCKED, NEEDS_REVIEW, CANCELLED.
Every work order must include task scope, deliverable, acceptance criteria, due date (or NOT SET), client/work reference, permitted platforms, assigned worker/device, and required approvals.

## Auto mode policy
- Online: use only connected, authorized services; respect API permissions, rate limits, and platform rules.
- Offline: run only preloaded SOPs, local tools/models, and tasks that do not require external data or network actions.
- Reconnect: sync queued events safely; do not repeat non-idempotent external actions; request review for conflicts.
- No claim of continuous operation when Android suspends the app or a device is powered off. Reliable background work requires a separately deployed worker/service and explicit runtime tests.

## Agent permission levels
- READ: inspect assigned task and approved source material.
- LOCAL_EXECUTE: edit/process assigned local files.
- EXTERNAL_DRAFT: prepare content but do not publish or send.
- EXTERNAL_EXECUTE: only after explicit owner approval for that action.
- ADMIN: owner-only device enrollment, access changes, and system configuration.

Default is least privilege. Bots must show current task, activity, connectivity, last sync, and pause/stop status. No hidden screen, microphone, camera, or personal-device surveillance.

## Dashboard minimum fields
Worker ID, device ID, device label, assigned tasks, agent state, online/offline state, last seen, last sync, battery (only if device voluntarily reports it), task progress, error, approval state, and audit-log reference.
Do not collect battery/location/usage telemetry unless necessary, disclosed, and approved.

## Required verification gates
1. Create five worker records and fifteen device records without real personal data.
2. Confirm three device assignments per worker.
3. Confirm workers cannot access another worker's restricted records.
4. Pause/stop agent and verify no new actions run.
5. Run a local offline task and verify queued event persistence.
6. Reconnect and verify exactly-once logical synchronization.
7. Confirm external publish/send remains blocked until owner approval.
8. Verify backup, restore, audit log, and offboarding/reassignment flow.
9. Test Android background restrictions and document limitations.

## Not yet available
No device agent, scheduler, offline model, cloud sync endpoint, workforce UI, worker accounts, or 15-device hardware fleet is confirmed as implemented. Existing app is a local task tracker; it must not be represented as an autonomous coordinator.
