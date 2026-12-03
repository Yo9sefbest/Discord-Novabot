const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const embeds = require('../../utils/embeds');
const { hierarchyError } = require('../../utils/permissions');
const { modLog } = require('../../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban').setDescription('Ban a user from the server')
    .addUserOption((o) => o.setName('user').setDescription('User to ban').setRequired(true))
    .addStringOption((o) => o.setName('reason').setDescription('Reason for the ban'))
    .addIntegerOption((o) => o.setName('delete_days').setDescription('Days of messages to delete (0-7)').setMinValue(0).setMaxValue(7))
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setDMPermission(false),

  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const member = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason') ?? 'No reason provided';
    const days = interaction.options.getInteger('delete_days') ?? 0;

    if (member) {
      const err = hierarchyError(interaction, member);
      if (err) return interaction.reply({ embeds: [embeds.error(err)], flags: MessageFlags.Ephemeral });
    }
    await user.send(`You were banned from **${interaction.guild.name}**.\nReason: ${reason}`).catch(() => {});
    await interaction.guild.members.ban(user, { reason: `${interaction.user.tag}: ${reason}`, deleteMessageSeconds: days * 86400 });
    await modLog(interaction.guild, { action: 'Ban', target: user, moderator: interaction.user, reason });
    return interaction.reply({ embeds: [embeds.success(`Banned **${user.tag}** — ${reason}`)] });
  },
};
