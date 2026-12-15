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
