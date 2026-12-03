const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const embeds = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('slowmode').setDescription('Set slowmode for this channel')
    .addIntegerOption((o) => o.setName('seconds').setDescription('0 to disable, max 21600').setMinValue(0).setMaxValue(21600).setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .setDMPermission(false),

  async execute(interaction) {
    const seconds = interaction.options.getInteger('seconds');
    await interaction.channel.setRateLimitPerUser(seconds);
    return interaction.reply({ embeds: [embeds.success(seconds ? `Slowmode set to **${seconds}s**.` : 'Slowmode disabled.')] });
  },
};
