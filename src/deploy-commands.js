const { REST, Routes } = require('discord.js');
const config = require('./config');
const { readCommandFiles } = require('./handlers/commandHandler');

(async () => {
  if (!config.token || !config.clientId) {
    console.error('DISCORD_TOKEN and CLIENT_ID are required in .env');
    process.exit(1);
  }
  const body = readCommandFiles().map((c) => c.data.toJSON());
  const rest = new REST().setToken(config.token);
  const route = config.guildId
    ? Routes.applicationGuildCommands(config.clientId, config.guildId)
    : Routes.applicationCommands(config.clientId);
  await rest.put(route, { body });
  console.log(`Deployed ${body.length} commands ${config.guildId ? `to guild ${config.guildId}` : 'globally'}.`);
})().catch((e) => { console.error(e); process.exit(1); });
