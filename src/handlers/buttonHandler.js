const fs = require('fs');
const path = require('path');

function loadButtons(client) {
  const dir = path.join(__dirname, '..', 'buttons');
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.js'))) {
    const button = require(path.join(dir, file));
    client.buttons.set(button.id, button);
  }
}

module.exports = { loadButtons };
