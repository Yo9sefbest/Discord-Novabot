const { ChannelType, PermissionFlagsBits: P, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js');
const { getSettings } = require('../database');
const { colors } = require('../config');

module.exports = {
  id: 'ticket_open',
  async execute(interaction) {
    const { guild, user } = interaction;
    const s = getSettings(guild.id);
    const existing = guild.channels.cache.find((c) => c.topic === `ticket:${user.id}`);
    if (existing) return interaction.reply({ content: `You already have an open ticket: ${existing}`, flags: MessageFlags.Ephemeral });

    const access = [P.ViewChannel, P.SendMessages, P.ReadMessageHistory, P.AttachFiles];
    const overwrites = [
      { id: guild.id, deny: [P.ViewChannel] },
      { id: user.id, allow: access },
      { id: interaction.client.user.id, allow: [...access, P.ManageChannels] },
    ];
    if (s.ticket_staff_role) overwrites.push({ id: s.ticket_staff_role, allow: [...access, P.ManageMessages] });

    const channel = await guild.channels.create({
      name: `ticket-${user.username}`.slice(0, 90),
      type: ChannelType.GuildText,
      parent: s.ticket_category || null,
      topic: `ticket:${user.id}`,
      permissionOverwrites: overwrites,
    });

    const embed = new EmbedBuilder().setColor(colors.primary).setTitle('🎫 Ticket opened')
      .setDescription(`Hi ${user}, describe your issue and ${s.ticket_staff_role ? `<@&${s.ticket_staff_role}>` : 'our staff'} will be with you shortly.`);
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('ticket_close').setLabel('Close ticket').setEmoji('🔒').setStyle(ButtonStyle.Danger),
    );
    await channel.send({ content: `${user}${s.ticket_staff_role ? ` <@&${s.ticket_staff_role}>` : ''}`, embeds: [embed], components: [row] });
    return interaction.reply({ content: `Your ticket has been created: ${channel}`, flags: MessageFlags.Ephemeral });
  },
};
