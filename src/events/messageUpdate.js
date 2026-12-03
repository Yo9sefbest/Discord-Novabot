const { Events, EmbedBuilder } = require('discord.js');
const { sendLog } = require('../utils/logger');

module.exports = {
  name: Events.MessageUpdate,
  async execute(oldMsg, newMsg) {
    if (!newMsg.guild || oldMsg.partial || newMsg.author?.bot || oldMsg.content === newMsg.content) return;
    const embed = new EmbedBuilder().setColor(0xfee75c).setTitle('✏️ Message edited')
      .setDescription(`[Jump to message](${newMsg.url})`)
      .addFields(
        { name: 'Author', value: `${newMsg.author} (${newMsg.author.id})`, inline: true },
        { name: 'Channel', value: `${newMsg.channel}`, inline: true },
        { name: 'Before', value: (oldMsg.content || '*empty*').slice(0, 1000) },
        { name: 'After', value: (newMsg.content || '*empty*').slice(0, 1000) },
      ).setTimestamp();
    await sendLog(newMsg.guild, embed);
  },
};
