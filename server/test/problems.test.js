const assert = require('node:assert/strict');
const { once } = require('node:events');
const test = require('node:test');
const express = require('express');
const Problem = require('../models/Problem');
const problems = require('../routes/problems');

test('applies a scalar platform filter and limits API requests', async (t) => {
  const find = t.mock.method(Problem, 'find', () => ({
    sort: () => ({ lean: async () => [] }),
  }));
  const app = express();
  app.use('/api/problems', problems);

  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  }));
  const url = `http://127.0.0.1:${server.address().port}/api/problems`;

  const filtered = await fetch(url + '?platform=LeetCode');
  assert.equal(filtered.status, 200);
  assert.ok(filtered.headers.has('ratelimit'));
  assert.deepEqual(find.mock.calls[0].arguments[0], { platform: 'LeetCode' });

  const invalid = await fetch(url + '?platform=LeetCode&platform=CSES');
  assert.equal(invalid.status, 400);
  assert.equal(find.mock.callCount(), 1);
});
