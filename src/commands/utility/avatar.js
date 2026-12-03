const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { colors } = require('../../config');

module.exports = {
  data: new SlashCommandBuilder().setName('avatar').setDescription("Show a user's avatar")
    .addUserOption((o) => o.setName('user').setDescription('User')),
  async execute(interaction) {
    const user = interaction.options.getUser('user') ?? interaction.user;
    const embed = new EmbedBuilder().setColor(colors.primary).setTitle(`${user.username}'s avatar`)
      .setImage(user.displayAvatarURL({ size: 1024 }));
    return interaction.reply({ embeds: [embed] });
  },
};
