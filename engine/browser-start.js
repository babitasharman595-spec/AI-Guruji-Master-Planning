/**
 * Browser bootstrap for the AI Guruji local-first engine.
 * The worker runs while this app page is alive; it is not an OS background service.
 * Do not put credentials, OTPs, tokens, or private customer data in task payloads.
 */
import { AIGurujiEngine, LocalStorageStore } from "./ai-guruji-engine.js";

const GLOBAL_KEY = "__AI_GURUJI_ENGINE__";

export async function startAIGuruji({ storage = globalThis.localStorage, handlers = {}, workerIntervalMs = 1000 } = {}) {
  if (!storage) throw new Error("Browser storage is unavailable");
  const engine = new AIGurujiEngine({
    store: new LocalStorageStore(storage),
    handlers
  });
  await engine.start();
  engine.startWorker({ intervalMs: workerIntervalMs });
  return engine;
}

export function attachAIGurujiToWindow(engine, target = globalThis.window) {
  if (!target) throw new Error("Window is unavailable");
  Object.defineProperty(target, GLOBAL_KEY, {
    value: engine,
    configurable: true,
    writable: false
  });
  return engine.snapshot();
}
