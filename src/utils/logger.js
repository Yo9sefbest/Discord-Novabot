const { EmbedBuilder } = require('discord.js');
const { getSettings } = require('../database');

async function sendLog(guild, embed) {
  const { log_channel } = getSettings(guild.id);
  if (!log_channel) return;
  const channel = guild.channels.cache.get(log_channel);
  if (channel?.isTextBased()) await channel.send({ embeds: [embed] }).catch(() => {});
}

function modLog(guild, { action, target, moderator, reason, color = 0xed4245, extra }) {
  const embed = new EmbedBuilder()
    .setColor(color)
    .setTitle(`🔨 ${action}`)
    .addFields(
      { name: 'User', value: `${target} (${target.id})`, inline: true },
      { name: 'Moderator', value: `${moderator}`, inline: true },
      { name: 'Reason', value: reason || 'No reason provided' },
    )
    .setTimestamp();
  if (extra) embed.addFields(extra);
  return sendLog(guild, embed);
}

module.exports = { sendLog, modLog };
