import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanMeeting } from './meetingLogic.js';

test('own prompt is removed, real reply stays', () => {
  const own = 'विषय: x\n\nइन रायों के आधार पर सॉफ़्टवेयर का काम चरण-दर-चरण शुरू करें।';
  assert.deepEqual(cleanMeeting({ topic: 'अपडे' + own, replies: { Gemini: own, Claude: 'ठीक' } }), { topic: '', replies: { Claude: 'ठीक' } });
  assert.deepEqual(cleanMeeting('plain text'), { topic: '', replies: {} });
});
