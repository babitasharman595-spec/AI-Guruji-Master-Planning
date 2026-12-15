import test from "node:test";
import assert from "node:assert/strict";
import handler from "../api/gemini.js";

function mockResponse() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    status(code) { this.statusCode = code; return this; },
    setHeader(name, value) { this.headers[name] = value; return this; },
    json(value) { this.body = value; return this; }
  };
}

const oldKey = process.env.GEMINI_API_KEY;
const oldCode = process.env.AI_GURUJI_ACCESS_CODE;
const oldModel = process.env.GEMINI_MODEL;
const oldFetch = globalThis.fetch;

test("Gemini proxy refuses to run until both server secrets exist", async () => {
  delete process.env.GEMINI_API_KEY;
  delete process.env.AI_GURUJI_ACCESS_CODE;
  const res = mockResponse();
  await handler({ method: "POST", headers: {}, body: { prompt: "hello" } }, res);
  assert.equal(res.statusCode, 503);
  assert.equal(res.body.code, "SETUP_REQUIRED");
});

test("Gemini proxy requires owner access code", async () => {
  process.env.GEMINI_API_KEY = "test-server-key";
  process.env.AI_GURUJI_ACCESS_CODE = "a-long-test-access-code";
  const res = mockResponse();
  await handler({ method: "POST", headers: { "x-ai-guruji-access-code": "wrong-code-0000" }, body: { prompt: "hello" } }, res);
  assert.equal(res.statusCode, 401);
  assert.equal(res.body.code, "OWNER_ACCESS_REQUIRED");
});

test("Gemini 429 is surfaced as free quota exhaustion with no paid fallback", async () => {
  process.env.GEMINI_API_KEY = "test-server-key";
  process.env.AI_GURUJI_ACCESS_CODE = "a-long-test-access-code";
  globalThis.fetch = async () => ({ ok: false, status: 429, json: async () => ({}) });
  const res = mockResponse();
  await handler({ method: "POST", headers: { "x-ai-guruji-access-code": "a-long-test-access-code" }, body: { prompt: "hello" } }, res);
  assert.equal(res.statusCode, 429);
  assert.equal(res.body.code, "FREE_QUOTA_EXHAUSTED");
  assert.match(res.body.message, /No paid fallback/);
});

test("Gemini key is sent only in server request header and successful response is labelled free-only", async () => {
  process.env.GEMINI_API_KEY = "test-server-key";
  process.env.AI_GURUJI_ACCESS_CODE = "a-long-test-access-code";
  let captured;
  globalThis.fetch = async (url, options) => {
    captured = { url, options };
    return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: "नमस्ते" }] } }] }) };
  };
  const res = mockResponse();
  await handler({ method: "POST", headers: { "x-ai-guruji-access-code": "a-long-test-access-code" }, body: { prompt: "hello" } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.reply, "नमस्ते");
  assert.equal(res.body.tierPolicy, "FREE_ONLY_NO_PAID_FALLBACK");
  assert.equal(captured.options.headers["x-goog-api-key"], "test-server-key");
  assert.equal(captured.url.includes("test-server-key"), false);
});

test("restore test environment", () => {
  if (oldKey === undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY = oldKey;
  if (oldCode === undefined) delete process.env.AI_GURUJI_ACCESS_CODE; else process.env.AI_GURUJI_ACCESS_CODE = oldCode;
  if (oldModel === undefined) delete process.env.GEMINI_MODEL; else process.env.GEMINI_MODEL = oldModel;
  globalThis.fetch = oldFetch;
  assert.ok(true);
});
