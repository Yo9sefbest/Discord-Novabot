const fs = require('fs');
const path = require('path');

function loadEvents(client) {
  const dir = path.join(__dirname, '..', 'events');
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.js'))) {
    const event = require(path.join(dir, file));
    const run = (...args) =>
      Promise.resolve(event.execute(...args, client)).catch((e) => console.error(`[event:${event.name}]`, e));
    event.once ? client.once(event.name, run) : client.on(event.name, run);
  }
}

module.exports = { loadEvents };
