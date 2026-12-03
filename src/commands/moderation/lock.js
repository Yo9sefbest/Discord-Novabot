const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const embeds = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('lock').setDescription('Lock or unlock this channel for @everyone')
    .addSubcommand((s) => s.setName('on').setDescription('Lock the channel'))
    .addSubcommand((s) => s.setName('off').setDescription('Unlock the channel'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .setDMPermission(false),

  async execute(interaction) {
    const lock = interaction.options.getSubcommand() === 'on';
    await interaction.channel.permissionOverwrites.edit(interaction.guild.id, { SendMessages: lock ? false : null });
    return interaction.reply({ embeds: [embeds.success(lock ? '🔒 Channel locked.' : '🔓 Channel unlocked.')] });
  },
};
