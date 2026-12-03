const test = require('node:test');
const assert = require('node:assert/strict');
const { parseDuration, formatDuration } = require('../src/utils/duration');

test('parses combined durations and surrounding whitespace', () => {
  assert.equal(parseDuration(' 1h 30m '), 5_400_000);
  assert.equal(parseDuration('2w'), 1_209_600_000);
});

test('rejects empty, zero, and partially valid durations', () => {
  for (const input of ['', '   ', '0m', '1h later', 'abc', '3x']) {
    assert.equal(parseDuration(input), null, `expected ${JSON.stringify(input)} to be rejected`);
  }
});

test('formats durations as readable parts', () => {
  assert.equal(formatDuration(90_061_000), '1d 1h 1m 1s');
  assert.equal(formatDuration(0), '0s');
});
