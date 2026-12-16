import test from "node:test";
import assert from "node:assert/strict";
import { AIGurujiEngine, MemoryStore } from "./ai-guruji-engine.js";

test("engine persists queued tasks and completes only registered handlers", async () => {
  const store = new MemoryStore();
  const engine = new AIGurujiEngine({ store, handlers: { echo: async payload => payload.message } });
  await engine.start();
  const task = await engine.enqueue({ type: "echo", payload: { message: "hello" }, id: "t1" });
  assert.equal(task.status, "queued");
  const result = await engine.runNext();
  assert.equal(result.status, "complete");
  assert.equal(result.result, "hello");
  const restored = new AIGurujiEngine({ store });
  await restored.start();
  assert.equal(restored.snapshot().tasks[0].status, "complete");
});

test("unknown task types are blocked rather than executed", async () => {
  const engine = new AIGurujiEngine({ store: new MemoryStore() });
  await engine.start();
  await engine.enqueue({ type: "unapproved", id: "t2" });
  const result = await engine.runNext();
  assert.equal(result.status, "blocked");
});

test("handler failures are recorded without crashing the engine", async () => {
  const engine = new AIGurujiEngine({
    store: new MemoryStore(),
    handlers: { fail: async () => { throw new Error("expected failure"); } }
  });
  await engine.start();
  await engine.enqueue({ type: "fail", id: "t3" });
  const result = await engine.runNext();
  assert.equal(result.status, "failed");
  assert.equal(result.error, "expected failure");
});


test("engine restart marks in-flight tasks interrupted and never auto-runs them", async () => {
  const store = new MemoryStore();
  const first = new AIGurujiEngine({
    store,
    handlers: { slow: async () => "should not be repeated" }
  });
  await first.start();
  await first.enqueue({ type: "slow", id: "in-flight" });
  // Simulate a process ending after the task was persisted as running.
  first.state.tasks[0].status = "running";
  first.state.tasks[0].startedAt = "2026-12-16T10:00:00.000Z";
  await store.save(first.snapshot());

  const restarted = new AIGurujiEngine({ store });
  await restarted.start();
  const task = restarted.snapshot().tasks[0];
  assert.equal(task.status, "interrupted");
  assert.match(task.error, /owner review/i);
  assert.equal(await restarted.runNext(), null);
  assert.equal(restarted.snapshot().tasks[0].status, "interrupted");
  assert.ok(restarted.snapshot().events.some(event => event.type === "TASKS_INTERRUPTED_ON_RESTART"));
});
