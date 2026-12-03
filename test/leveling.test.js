const test = require('node:test');
const assert = require('node:assert/strict');
const { xpForLevel, levelFromXp, progressBar } = require('../src/utils/leveling');

test('calculates level boundaries and remaining XP', () => {
  assert.deepEqual(levelFromXp(0), { level: 0, current: 0, needed: 100 });
  assert.deepEqual(levelFromXp(xpForLevel(0)), { level: 1, current: 0, needed: 155 });
  assert.deepEqual(levelFromXp(xpForLevel(0) + 25), { level: 1, current: 25, needed: 155 });
});

test('keeps the progress bar within its requested width', () => {
  assert.equal(progressBar(25, 100, 4), '▰▱▱▱');
  assert.equal(progressBar(100, 100, 4), '▰▰▰▰');
  assert.equal(progressBar(200, 100, 4), '▰▰▰▰');
});
