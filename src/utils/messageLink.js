const DISCORD_HOSTS = new Set(['discord.com', 'canary.discord.com', 'ptb.discord.com', 'discordapp.com']);

function parseMessageLink(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || !DISCORD_HOSTS.has(url.hostname)) return null;

    const match = url.pathname.match(/^\/channels\/(\d+)\/(\d+)\/(\d+)\/?$/);
    if (!match) return null;

    return { guildId: match[1], channelId: match[2], messageId: match[3] };
  } catch {
    return null;
  }
}

module.exports = { parseMessageLink };
