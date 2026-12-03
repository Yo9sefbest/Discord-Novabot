const fs = require('fs');
const path = require('path');

const commandsDir = path.join(__dirname, '..', 'commands');

function readCommandFiles() {
  const commands = [];
  for (const category of fs.readdirSync(commandsDir)) {
    const catPath = path.join(commandsDir, category);
    if (!fs.statSync(catPath).isDirectory()) continue;
    for (const file of fs.readdirSync(catPath).filter((f) => f.endsWith('.js'))) {
      const command = require(path.join(catPath, file));
      if (!command.data || !command.execute) {
        console.warn(`[commands] ${category}/${file} is missing "data" or "execute"`);
        continue;
      }
      command.category = category;
      commands.push(command);
    }
  }
  return commands;
}

function loadCommands(client, { log = true } = {}) {
  for (const command of readCommandFiles()) client.commands.set(command.data.name, command);
  if (log) console.log(`[commands] loaded ${client.commands.size}`);
}

module.exports = { loadCommands, readCommandFiles };
