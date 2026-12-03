const assert = require('node:assert/strict');
const { once } = require('node:events');
const test = require('node:test');
const express = require('express');
const digestService = require('../services/dailyDigestService');

test('the digest route validates UTC dates and declines overlapping work', async t => {
  let busy = false;
  const start = t.mock.method(digestService, 'startDailyDigest', () => busy ? null : Promise.resolve());
  const app = express();
  app.use(express.json());
  app.use('/api/digest', require('../routes/digest'));

  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const url = 'http://127.0.0.1:' + server.address().port + '/api/digest/send';
  const send = (startDate, endDate) => fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ startDate, endDate }),
  });

  assert.equal((await send('2026-02-30', '2026-03-03')).status, 400);
  assert.equal((await send('2026-02-30T22:00:00.000Z', '2026-03-03')).status, 400);
  assert.equal((await send('2026-03-03', '2026-03-02')).status, 400);
  assert.equal(start.mock.callCount(), 0);

  const accepted = await send('2026-03-03T10:45:00.000Z', '2026-03-03');
  assert.equal(accepted.status, 202);
  assert.ok(accepted.headers.get('ratelimit'));
  assert.deepEqual(start.mock.calls[0].arguments, [{ startDate: '2026-03-03', endDate: '2026-03-03' }]);

  busy = true;
  assert.equal((await send('2026-03-03', '2026-03-03')).status, 409);
});
