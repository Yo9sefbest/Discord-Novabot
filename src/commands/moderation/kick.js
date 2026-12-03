const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const embeds = require('../../utils/embeds');
const { hierarchyError } = require('../../utils/permissions');
const { modLog } = require('../../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick').setDescription('Kick a member from the server')
    .addUserOption((o) => o.setName('user').setDescription('Member to kick').setRequired(true))
    .addStringOption((o) => o.setName('reason').setDescription('Reason for the kick'))
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .setDMPermission(false),

  async execute(interaction) {
    const member = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason') ?? 'No reason provided';
    if (!member) return interaction.reply({ embeds: [embeds.error('That user is not in this server.')], flags: MessageFlags.Ephemeral });
    const err = hierarchyError(interaction, member);
    if (err) return interaction.reply({ embeds: [embeds.error(err)], flags: MessageFlags.Ephemeral });

    await member.user.send(`You were kicked from **${interaction.guild.name}**.\nReason: ${reason}`).catch(() => {});
    await member.kick(`${interaction.user.tag}: ${reason}`);
    await modLog(interaction.guild, { action: 'Kick', target: member.user, moderator: interaction.user, reason, color: 0xe67e22 });
    return interaction.reply({ embeds: [embeds.success(`Kicked **${member.user.tag}** — ${reason}`)] });
  },
};
