import test from "node:test";
import assert from "node:assert/strict";
import { AIGurujiEngine, MemoryStore } from "./ai-guruji-engine.js";
import {
  createStrictLineRunner,
  createEngineLineExecutor
} from "./strict-line-runner.js";

function memoryStorage() {
  const data = new Map();
  return {
    setItem(key, value) { data.set(key, value); },
    getItem(key) { return data.get(key) ?? null; }
  };
}

test("strict runner executes sequentially and saves verified results", async () => {
  const order = [];
  const runner = createStrictLineRunner({
    storage: memoryStorage(),
    executeLine: async (line, step) => {
      order.push(step);
      return { success: true, line };
    }
  });

  const result = await runner.runLineByLine([" first ", "second"]);
  assert.deepEqual(order, [1, 2]);
  assert.equal(result.completedLines, 2);
  assert.equal(result.failed, false);
  assert.equal(result.saved, true);
});

test("strict runner stops at first unverified result", async () => {
  const order = [];
  const runner = createStrictLineRunner({
    storage: memoryStorage(),
    executeLine: async (_line, step) => {
      order.push(step);
      return step === 1 ? { success: false } : { success: true };
    }
  });

  const result = await runner.runLineByLine(["one", "two"]);
  assert.deepEqual(order, [1]);
  assert.equal(result.results[0].status, "FAILED");
  assert.equal(result.pendingLines, 1);
});

test("engine adapter runs only its own verified task", async () => {
  const engine = new AIGurujiEngine({ store: new MemoryStore() });
  await engine.start();

  const executeLine = createEngineLineExecutor(engine, async (line, step) => ({
    success: true, line, step
  }));
  const runner = createStrictLineRunner({
    storage: memoryStorage(),
    executeLine
  });

  const result = await runner.runLineByLine(["audit connector"]);
  assert.equal(result.completedLines, 1);
  assert.equal(engine.snapshot().tasks[0].status, "complete");
});

test("engine adapter executes its own task without consuming unrelated queued tasks", async () => {
  const engine = new AIGurujiEngine({ store: new MemoryStore() });
  await engine.start();
  await engine.enqueue({ type: "unrelated", id: "unrelated-1" });

  const executeLine = createEngineLineExecutor(engine, async (line, step) => ({
    success: true, line, step
  }));
  const result = await executeLine("line", 1);
  const tasks = engine.snapshot().tasks;

  assert.equal(result.success, true);
  assert.equal(tasks.find(task => task.id === "unrelated-1").status, "queued");
  assert.equal(tasks.find(task => task.type === "guruji-strict-line").status, "complete");
});
