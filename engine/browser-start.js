/**
 * Browser bootstrap for the AI Guruji local-first engine.
 * Call startAIGuruji() from the host app after its UI is ready.
 * Do not put credentials, OTPs, tokens, or private customer data in task payloads.
 */
import { AIGurujiEngine, LocalStorageStore } from "./ai-guruji-engine.js";

const GLOBAL_KEY = "__AI_GURUJI_ENGINE__";

export async function startAIGuruji({ storage = globalThis.localStorage, handlers = {} } = {}) {
  if (!storage) throw new Error("Browser storage is unavailable");
  const engine = new AIGurujiEngine({
    store: new LocalStorageStore(storage),
    handlers
  });
  await engine.start();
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
