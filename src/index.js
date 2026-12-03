const { Client, GatewayIntentBits, Partials, Collection, Events } = require('discord.js');
const config = require('./config');
const { loadCommands } = require('./handlers/commandHandler');
const { loadEvents } = require('./handlers/eventHandler');
const { loadButtons } = require('./handlers/buttonHandler');
const { loginWithRetry } = require('./utils/loginWithRetry');

if (!config.token) {
  console.error('Missing DISCORD_TOKEN. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

process.on('unhandledRejection', (err) => console.error('[unhandledRejection]', err));
let hasLoggedCommands = false;

function createClient() {
  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMembers,        // privileged: enable in the Developer Portal
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,      // privileged: enable in the Developer Portal
      GatewayIntentBits.GuildMessageReactions,
    ],
    partials: [Partials.Message, Partials.Channel, Partials.Reaction],
    rest: { timeout: 30_000, retries: 5 },
  });

  client.commands = new Collection();
  client.buttons = new Collection();

  loadCommands(client, { log: !hasLoggedCommands });
  hasLoggedCommands = true;
  loadButtons(client);
  loadEvents(client);

  client.on(Events.Error, (error) => console.error('[discord:client]', error.message));
  client.on(Events.ShardError, (error, shardId) => {
    console.warn(`[discord:shard ${shardId}] Connection error; Discord.js will attempt to reconnect. (${error.code || error.message})`);
  });

  return client;
}

loginWithRetry(createClient, config.token).catch((error) => {
  console.error('[startup] Discord login failed. Check the bot token and enabled intents.', error);
  process.exitCode = 1;
});
