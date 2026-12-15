/**
 * AI Guruji offline task engine — safe, local-first task coordinator.
 * Executes only explicitly registered handlers; never evals task payloads.
 */
const KEY = "ai-guruji-engine-v1";

export class MemoryStore {
  constructor(initial = null) { this.value = initial; }
  async load() { return this.value; }
  async save(value) { this.value = structuredClone(value); }
}

export class LocalStorageStore {
  constructor(storage = globalThis.localStorage, key = KEY) {
    if (!storage) throw new Error("LocalStorage is unavailable");
    this.storage = storage;
    this.key = key;
  }
  async load() {
    const raw = this.storage.getItem(this.key);
    return raw ? JSON.parse(raw) : null;
  }
  async save(value) { this.storage.setItem(this.key, JSON.stringify(value)); }
}

export class AIGurujiEngine {
  constructor({ store = new MemoryStore(), handlers = {}, now = () => new Date().toISOString() } = {}) {
    this.store = store;
    this.handlers = new Map(Object.entries(handlers));
    this.now = now;
    this.state = { version: 1, running: false, tasks: [], events: [] };
    this.busy = false;
    this.workerTimer = null;
    this.workerRunning = false;
    this.workerIntervalMs = 1000;
  }

  async start() {
    const saved = await this.store.load();
    if (saved?.version === 1) this.state = saved;
    this.state.running = true;
    this.#event("ENGINE_STARTED");
    await this.#save();
    return this.snapshot();
  }

  async stop() {
    this.stopWorker();
    this.state.running = false;
    this.#event("ENGINE_STOPPED");
    await this.#save();
    return this.snapshot();
  }

  startWorker({ intervalMs = 1000 } = {}) {
    if (!this.state.running) throw new Error("Engine must be started before its worker");
    if (!Number.isFinite(intervalMs) || intervalMs < 50) throw new RangeError("Worker interval must be at least 50ms");
    if (this.workerRunning) return false;
    this.workerRunning = true;
    this.workerIntervalMs = intervalMs;
    this.#event("WORKER_STARTED", { intervalMs });
    this.#scheduleWorker(0);
    return true;
  }

  stopWorker() {
    if (!this.workerRunning) return false;
    this.workerRunning = false;
    if (this.workerTimer !== null) clearTimeout(this.workerTimer);
    this.workerTimer = null;
    this.#event("WORKER_STOPPED");
    void this.#save();
    return true;
  }

  registerHandler(type, handler) {
    if (!type || typeof handler !== "function") throw new TypeError("A named task handler is required");
    this.handlers.set(type, handler);
  }

  async enqueue({ type, payload = {}, createdBy = "owner", id = crypto.randomUUID() }) {
    if (!type || typeof type !== "string") throw new TypeError("Task type is required");
    const task = { id, type, payload, createdBy, status: "queued", createdAt: this.now(), attempts: 0 };
    this.state.tasks.push(task);
    this.#event("TASK_QUEUED", { taskId: id, type });
    await this.#save();
    return structuredClone(task);
  }

  async runNext(context = {}) {
    if (!this.state.running) throw new Error("Engine is not started");
    if (this.busy) return null;
    const task = this.state.tasks.find(item => item.status === "queued");
    if (!task) return null;
    const handler = this.handlers.get(task.type);
    if (!handler) {
      task.status = "blocked";
      task.error = "No approved handler registered for this task type";
      task.updatedAt = this.now();
      this.#event("TASK_BLOCKED", { taskId: task.id });
      await this.#save();
      return structuredClone(task);
    }
    this.busy = true;
    task.status = "running";
    task.attempts += 1;
    task.startedAt = this.now();
    await this.#save();
    try {
      task.result = await handler(structuredClone(task.payload), { ...context, taskId: task.id });
      task.status = "complete";
      task.completedAt = this.now();
      this.#event("TASK_COMPLETED", { taskId: task.id });
    } catch (error) {
      task.status = "failed";
      task.error = String(error?.message || error);
      task.updatedAt = this.now();
      this.#event("TASK_FAILED", { taskId: task.id, error: task.error });
    } finally {
      this.busy = false;
      await this.#save();
    }
    return structuredClone(task);
  }

  snapshot() { return structuredClone(this.state); }

  #scheduleWorker(delay = this.workerIntervalMs) {
    if (!this.workerRunning) return;
    this.workerTimer = setTimeout(async () => {
      this.workerTimer = null;
      if (!this.workerRunning) return;
      try {
        await this.runNext({ source: "local-worker" });
      } catch (error) {
        this.#event("WORKER_ERROR", { error: String(error?.message || error) });
        await this.#save();
      }
      this.#scheduleWorker();
    }, delay);
  }

  #event(type, details = {}) {
    this.state.events.push({ type, at: this.now(), ...details });
    if (this.state.events.length > 500) this.state.events.shift();
  }

  async #save() { await this.store.save(this.state); }
}
