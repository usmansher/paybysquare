import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildApp } from '../src/app.js';

test('requests over the cap get 429', async () => {
  const app = buildApp({ rateLimit: 2 });
  const codes = [];
  for (let i = 0; i < 3; i += 1) {
    codes.push((await app.inject({ url: '/healthz' })).statusCode);
  }
  await app.close();
  assert.deepEqual(codes, [200, 200, 429]);
});

test('failed auth attempts count against the cap', async () => {
  const app = buildApp({ rateLimit: 2, authToken: 'secret' });
  const codes = [];
  for (let i = 0; i < 3; i += 1) {
    const res = await app.inject({
      method: 'POST',
      url: '/v1/payload',
      headers: { authorization: 'Bearer wrong' },
      payload: {},
    });
    codes.push(res.statusCode);
  }
  await app.close();
  assert.deepEqual(codes, [401, 401, 429]);
});
