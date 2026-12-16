/**
 * Strict sequential line runner for AI Guruji.
 * Lines execute only through an explicitly supplied executor.
 * A line is DONE only when the executor returns { success: true }.
 */

const DEFAULT_KEY = "GURUJI_STRICT_LINE_STATE_V1";

const clean = value => String(value ?? "")
  .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
  .normalize("NFC")
  .trim();

export function createStrictLineRunner({
  executeLine,
  storage = globalThis.localStorage,
  key = DEFAULT_KEY,
  now = () => new Date().toISOString()
} = {}) {
  if (typeof executeLine !== "function") {
    throw new Error("EXECUTOR_REQUIRED");
  }

  async function runLineByLine(lines = []) {
    const list = Array.isArray(lines) ? lines.map(clean).filter(Boolean) : [];
    const results = [];
    let failed = false;

    for (let index = 0; index < list.length; index += 1) {
      const line = list[index];
      const step = index + 1;
      const startedAt = now();

      try {
        const output = await executeLine(line, step);
        if (output?.success !== true) {
          throw new Error("EXECUTION_NOT_VERIFIED");
        }
        results.push({
          step, line, status: "DONE", startedAt,
          finishedAt: now(), output
        });
      } catch (error) {
        failed = true;
        results.push({
          step, line, status: "FAILED", startedAt,
          finishedAt: now(), error: clean(error?.message || error)
        });
        break;
      }
    }

    const record = {
      mode: "STRICT_SINGLE_MEANING_LINE_BY_LINE",
      totalLines: list.length,
      completedLines: results.filter(item => item.status === "DONE").length,
      failed,
      pendingLines: list.length - results.length,
      results,
      completedAt: now()
    };

    try {
      if (!storage || typeof storage.setItem !== "function") {
        throw new Error("STORAGE_UNAVAILABLE");
      }
      storage.setItem(key, JSON.stringify(record));
      record.saved = true;
    } catch (error) {
      record.saved = false;
      record.saveError = clean(error?.message || error);
    }

    return record;
  }

  return Object.freeze({ runLineByLine });
}

/**
 * Connects the runner to the existing local task engine.
 * It refuses to run while another queued task exists, so it cannot
 * accidentally consume an unrelated task from the engine queue.
 */
export function createEngineLineExecutor(
  engine,
  executeLine,
  { handlerType = "guruji-strict-line" } = {}
) {
  if (!engine || typeof engine.enqueue !== "function" ||
      typeof engine.runNext !== "function" ||
      typeof engine.snapshot !== "function" ||
      typeof engine.registerHandler !== "function") {
    throw new Error("VALID_ENGINE_REQUIRED");
  }
  if (typeof executeLine !== "function") {
    throw new Error("EXECUTOR_REQUIRED");
  }

  engine.registerHandler(handlerType, async (payload, context) => {
    const output = await executeLine(payload.line, payload.step, context);
    if (output?.success !== true) {
      throw new Error("EXECUTION_NOT_VERIFIED");
    }
    return output;
  });

  return async (line, step) => {
    if (!engine.snapshot().running) {
      throw new Error("ENGINE_NOT_STARTED");
    }
    if (engine.snapshot().tasks.some(task => task.status === "queued")) {
      throw new Error("ENGINE_QUEUE_NOT_EMPTY");
    }

    const queued = await engine.enqueue({
      type: handlerType,
      payload: { line, step },
      createdBy: "strict-line-runner"
    });
    const completed = await engine.runNext();

    if (!completed || completed.id !== queued.id) {
      throw new Error("ENGINE_TASK_NOT_EXECUTED");
    }
    if (completed.status !== "complete" || completed.result?.success !== true) {
      throw new Error(completed.error || "ENGINE_TASK_NOT_VERIFIED");
    }
    return completed.result;
  };
}
