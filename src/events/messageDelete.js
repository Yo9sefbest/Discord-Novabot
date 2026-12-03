const { Events, EmbedBuilder } = require('discord.js');
const { sendLog } = require('../utils/logger');

module.exports = {
  name: Events.MessageDelete,
  async execute(message) {
    if (!message.guild || message.partial || message.author?.bot) return;
    const embed = new EmbedBuilder().setColor(0xed4245).setTitle('🗑️ Message deleted')
      .addFields(
        { name: 'Author', value: `${message.author} (${message.author.id})`, inline: true },
        { name: 'Channel', value: `${message.channel}`, inline: true },
        { name: 'Content', value: (message.content || '*no text*').slice(0, 1000) },
      ).setTimestamp();
    await sendLog(message.guild, embed);
  },
};
