import test from 'node:test';
import assert from 'node:assert/strict';
import { loadMemory, saveMemory, parsePlan, applyPlan, actionUrl } from './guruji-memory.js';

test('याद रखता है, गुप्त बातें नहीं', () => {
  const data = {};
  const store = { getItem: (k) => data[k], setItem: (k, v) => { data[k] = v; } };
  const plan = parsePlan('{"reply":"ठीक","remember":["नाम गुरु","OTP 1234"],"addTasks":["वीडियो"],"open":{"tool":"youtube","query":"कार्टून"}}');
  saveMemory(store, applyPlan(loadMemory(store), 'नमस्ते', plan));
  assert.deepEqual(loadMemory(store).facts, ['नाम गुरु']);
  assert.deepEqual(loadMemory(store).tasks, ['वीडियो']);
  assert.match(actionUrl(plan.open), /youtube\.com\/results/);
});
test('सादा जवाब और अनजान टूल', () => {
  assert.equal(parsePlan('नमस्ते').reply, 'नमस्ते');
  assert.equal(parsePlan('{"open":{"tool":"bank"}}').open, null);
});
