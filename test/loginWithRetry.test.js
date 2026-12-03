const test = require('node:test');
const assert = require('node:assert/strict');
const { isTransientNetworkError, retryDelay, loginWithRetry } = require('../src/utils/loginWithRetry');

test('recognizes Undici connection timeouts as transient', () => {
  const error = Object.assign(new Error('Connect Timeout Error'), { code: 'UND_ERR_CONNECT_TIMEOUT' });
  assert.equal(isTransientNetworkError(error), true);
  assert.equal(isTransientNetworkError({ status: 401, message: 'Unauthorized' }), false);
});

test('uses capped exponential backoff', () => {
  assert.equal(retryDelay(1), 1_000);
  assert.equal(retryDelay(3), 4_000);
  assert.equal(retryDelay(20), 60_000);
});

test('retries transient login failures and returns the connected client', async () => {
  let attempts = 0;
  const delays = [];
  const warnings = [];
  const result = await loginWithRetry(
    () => ({
      login: async (token) => {
        assert.equal(token, 'test-token');
        attempts++;
        if (attempts < 3) throw Object.assign(new Error('connect timed out'), { code: 'UND_ERR_CONNECT_TIMEOUT' });
      },
    }),
    'test-token',
    { wait: async (delay) => delays.push(delay), warn: (message) => warnings.push(message) },
  );

  assert.equal(attempts, 3);
  assert.deepEqual(delays, [1_000, 2_000]);
  assert.equal(warnings.length, 2);
  assert.equal(typeof result.login, 'function');
});

test('does not retry permanent login errors', async () => {
  let attempts = 0;
  await assert.rejects(loginWithRetry(() => ({
    login: async () => {
      attempts++;
      throw Object.assign(new Error('Unauthorized'), { status: 401 });
    },
  }), 'bad-token', { wait: async () => assert.fail('permanent error should not retry') }));
  assert.equal(attempts, 1);
});
