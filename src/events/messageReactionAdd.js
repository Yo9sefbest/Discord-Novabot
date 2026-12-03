const { Events, EmbedBuilder } = require('discord.js');
const { db, getSettings } = require('../database');

module.exports = {
  name: Events.MessageReactionAdd,
  async execute(reaction, user) {
    if (user.bot) return;
    if (reaction.partial) await reaction.fetch().catch(() => null);
    if (reaction.message.partial) await reaction.message.fetch().catch(() => null);
    const message = reaction.message;
    if (!message.guild || reaction.emoji.name !== '⭐') return;

    const s = getSettings(message.guild.id);
    if (!s.starboard_channel || message.channel.id === s.starboard_channel) return;
    const board = message.guild.channels.cache.get(s.starboard_channel);
    if (!board || !message.author) return;
    if (reaction.count < s.starboard_threshold) return;

    const header = `⭐ **${reaction.count}** | ${message.channel}`;
    const existing = db.prepare('SELECT star_message_id FROM starboard WHERE guild_id = ? AND message_id = ?').get(message.guild.id, message.id);

    if (existing) {
      const starMsg = await board.messages.fetch(existing.star_message_id).catch(() => null);
      await starMsg?.edit({ content: header }).catch(() => {});
      return;
    }

    const embed = new EmbedBuilder().setColor(0xffac33)
      .setAuthor({ name: message.author.username, iconURL: message.author.displayAvatarURL() })
      .setDescription(message.content || null)
      .addFields({ name: 'Source', value: `[Jump to message](${message.url})` })
      .setTimestamp(message.createdAt);
    const image = message.attachments.find((a) => a.contentType?.startsWith('image/'));
    if (image) embed.setImage(image.url);

    const sent = await board.send({ content: header, embeds: [embed] }).catch(() => null);
    if (sent) db.prepare('INSERT INTO starboard (guild_id, message_id, star_message_id) VALUES (?, ?, ?)').run(message.guild.id, message.id, sent.id);
  },
};
