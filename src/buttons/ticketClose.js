const { AttachmentBuilder, EmbedBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { getSettings } = require('../database');

module.exports = {
  id: 'ticket_close',
  async execute(interaction) {
    const { channel, guild, member } = interaction;
    if (!channel.topic?.startsWith('ticket:')) return;
    const s = getSettings(guild.id);
    const openerId = channel.topic.split(':')[1];

    const allowed = member.id === openerId
      || member.permissions.has(PermissionFlagsBits.ManageChannels)
      || (s.ticket_staff_role && member.roles.cache.has(s.ticket_staff_role));
    if (!allowed) return interaction.reply({ content: "You can't close this ticket.", flags: MessageFlags.Ephemeral });

    await interaction.reply('🔒 Closing this ticket in 5 seconds…');

    // Transcript -> log channel
    if (s.log_channel) {
      const logChannel = guild.channels.cache.get(s.log_channel);
      const messages = [...(await channel.messages.fetch({ limit: 100 })).values()].reverse();
      const text = messages.map((m) => `[${m.createdAt.toISOString()}] ${m.author.tag}: ${m.content}${m.attachments.size ? ` [attachments: ${m.attachments.map((a) => a.url).join(', ')}]` : ''}`).join('\n');
      const file = new AttachmentBuilder(Buffer.from(text || 'Empty ticket'), { name: `${channel.name}-transcript.txt` });
      const embed = new EmbedBuilder().setColor(0x5865f2).setTitle('🎫 Ticket closed')
        .addFields({ name: 'Opened by', value: `<@${openerId}>`, inline: true }, { name: 'Closed by', value: `${interaction.user}`, inline: true })
        .setTimestamp();
      await logChannel?.send({ embeds: [embed], files: [file] }).catch(() => {});
    }
    setTimeout(() => channel.delete('Ticket closed').catch(() => {}), 5000);
  },
};
