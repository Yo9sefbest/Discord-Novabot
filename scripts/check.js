/* Sanity check used by CI: loads every command/event/button and validates command definitions. */
const fs = require('fs');
const path = require('path');
process.env.DISCORD_TOKEN ||= 'test';

const { readCommandFiles } = require('../src/handlers/commandHandler');
const { parseDuration, formatDuration } = require('../src/utils/duration');
const { levelFromXp, xpForLevel } = require('../src/utils/xp');

let failed = false;
const assert = (cond, msg) => { if (!cond) { console.error('✖', msg); failed = true; } };

const commands = readCommandFiles();
const names = new Set();
for (const c of commands) {
  const json = c.data.toJSON();
  assert(!names.has(json.name), `duplicate command name: ${json.name}`);
  names.add(json.name);
  assert(json.description?.length <= 100, `${json.name}: description too long`);
}
console.log(`✔ ${commands.length} commands valid`);

for (const dir of ['events', 'buttons']) {
  for (const f of fs.readdirSync(path.join(__dirname, '..', 'src', dir))) {
    const m = require(path.join(__dirname, '..', 'src', dir, f));
    assert(dir === 'events' ? m.name && m.execute : m.id && m.execute, `${dir}/${f} is malformed`);
  }
  console.log(`✔ ${dir} valid`);
}

assert(parseDuration('1h30m') === 5_400_000, 'parseDuration 1h30m');
assert(parseDuration('nope') === null, 'parseDuration invalid');
assert(formatDuration(90_061_000) === '1d 1h 1m 1s', 'formatDuration');
assert(levelFromXp(0).level === 0 && levelFromXp(xpForLevel(0)).level === 1, 'levelFromXp');
console.log('✔ utils OK');

process.exit(failed ? 1 : 0);
