import test from "node:test";
import assert from "node:assert/strict";
import { createGeminiHandler } from "./gemini-handler.js";
import { AIGurujiEngine } from "./ai-guruji-engine.js";

const ok = text => async () => ({ ok: true, status: 200, text: async () => JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }) });

test("requires proxy or runtime key provider", () => assert.throws(() => createGeminiHandler({})));
test("proxy mode: no key header, route label set", async () => {
  let seen;
  const h = createGeminiHandler({ endpoint: "https://proxy.example/gemini", fetchImpl: async (u, o) => { seen = { u, o }; return ok("hi")(); } });
  const r = await h({ prompt: "hello" });
  assert.equal(r.route, "ONLINE AI"); assert.equal(r.text, "hi");
  assert.equal(seen.o.headers["x-goog-api-key"], undefined);
});
test("direct mode sends injected key only in header", async () => {
  let seen;
  const h = createGeminiHandler({ getApiKey: async () => "TEST_KEY", fetchImpl: async (u, o) => { seen = { u, o }; return ok("x")(); } });
  await h({ prompt: "p" });
  assert.equal(seen.o.headers["x-goog-api-key"], "TEST_KEY");
  assert.ok(!seen.u.includes("TEST_KEY"));
});
test("HTTP error is surfaced exactly, not hidden", async () => {
  const h = createGeminiHandler({ endpoint: "https://p", fetchImpl: async () => ({ ok: false, status: 404, text: async () => "model gone" }) });
  await assert.rejects(h({ prompt: "p" }), /GEMINI_HTTP_404: model gone/);
});
test("empty response is failure", async () => {
  const h = createGeminiHandler({ endpoint: "https://p", fetchImpl: ok("") });
  await assert.rejects(h({ prompt: "p" }), /GEMINI_EMPTY_RESPONSE/);
});
test("engine runs gemini.prompt task end-to-end (mocked network)", async () => {
  const engine = new AIGurujiEngine({ handlers: { "gemini.prompt": createGeminiHandler({ endpoint: "https://p", fetchImpl: ok("GEMINI_API_OK") }) } });
  await engine.start();
  await engine.enqueue({ type: "gemini.prompt", payload: { prompt: "ping" } });
  const t = await engine.runNext();
  assert.equal(t.status, "complete"); assert.equal(t.result.text, "GEMINI_API_OK");
});
test("engine marks failed task failed with exact error", async () => {
  const engine = new AIGurujiEngine({ handlers: { "gemini.prompt": createGeminiHandler({ endpoint: "https://p", fetchImpl: async () => ({ ok: false, status: 429, text: async () => "quota" }) }) } });
  await engine.start();
  await engine.enqueue({ type: "gemini.prompt", payload: { prompt: "ping" } });
  const t = await engine.runNext();
  assert.equal(t.status, "failed"); assert.match(t.error, /GEMINI_HTTP_429/);
});
