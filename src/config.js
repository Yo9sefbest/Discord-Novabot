require('dotenv').config();

module.exports = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  guildId: process.env.GUILD_ID || null,
  colors: { primary: 0x5865f2, success: 0x57f287, error: 0xed4245, warn: 0xfee75c },
  xp: { min: 15, max: 25, cooldownMs: 60_000 },
  automod: {
    maxMentions: 5,          // messages with more unique mentions are deleted
    warnsBeforeTimeout: 3,   // auto-timeout when a member reaches this many warnings
    timeoutMs: 60 * 60 * 1000,
  },
};
