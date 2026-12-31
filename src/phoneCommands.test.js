import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCommand } from './phoneCommands.js';

test('chained command and risky block', () => {
  assert.deepEqual(parseCommand('YouTube खोलो फिर नीचे करो').steps, [{ action: 'open', value: 'YouTube' }, { action: 'down', value: '' }]);
  assert.ok(parseCommand('Send दबाओ').error);
  assert.ok(parseCommand('कुछ भी').error);
});
