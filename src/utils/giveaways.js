const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { db } = require('../database');
const { colors } = require('../config');

function buildGiveaway(g, entries, ended = false, winnerIds = []) {
  const ts = Math.floor(g.ends_at / 1000);
  const embed = new EmbedBuilder()
    .setColor(ended ? 0x747f8d : colors.primary)
    .setTitle(`🎉 ${g.prize}`)
    .setDescription([
      ended ? `**Ended** <t:${ts}:R>` : `Ends <t:${ts}:R> (<t:${ts}:f>)`,
      `Hosted by <@${g.host_id}>`,
      `Winners: **${g.winners}**`,
      ended ? `\n🏆 ${winnerIds.length ? winnerIds.map((id) => `<@${id}>`).join(', ') : 'No valid entries.'}` : '',
    ].join('\n'))
    .setFooter({ text: `${entries} entr${entries === 1 ? 'y' : 'ies'}` });
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('giveaway_enter').setLabel('Enter').setEmoji('🎉')
      .setStyle(ButtonStyle.Primary).setDisabled(ended),
  );
  return { embeds: [embed], components: [row] };
}

function pickWinners(giveawayId, count) {
  const entries = db.prepare('SELECT user_id FROM giveaway_entries WHERE giveaway_id = ?').all(giveawayId).map((r) => r.user_id);
  for (let i = entries.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [entries[i], entries[j]] = [entries[j], entries[i]];
  }
  return entries.slice(0, count);
}

async function endGiveaway(client, g, { reroll = false } = {}) {
  db.prepare('UPDATE giveaways SET ended = 1 WHERE id = ?').run(g.id);
  const winners = pickWinners(g.id, g.winners);
  const entries = db.prepare('SELECT COUNT(*) AS c FROM giveaway_entries WHERE giveaway_id = ?').get(g.id).c;
  const channel = await client.channels.fetch(g.channel_id).catch(() => null);
  if (!channel) return winners;
  const message = await channel.messages.fetch(g.message_id).catch(() => null);
  if (message && !reroll) await message.edit(buildGiveaway(g, entries, true, winners)).catch(() => {});
  await channel.send(
    winners.length
      ? `🎉 Congratulations ${winners.map((id) => `<@${id}>`).join(', ')}! You won **${g.prize}**!`
      : `😕 No valid entries for **${g.prize}**.`,
  ).catch(() => {});
  return winners;
}

module.exports = { buildGiveaway, endGiveaway };
