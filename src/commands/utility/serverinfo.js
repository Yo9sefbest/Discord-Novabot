const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { colors } = require('../../config');

module.exports = {
  data: new SlashCommandBuilder().setName('serverinfo').setDescription('Info about this server').setDMPermission(false),
  async execute(interaction) {
    const g = interaction.guild;
    const embed = new EmbedBuilder().setColor(colors.primary).setTitle(g.name).setThumbnail(g.iconURL({ size: 256 }))
      .addFields(
        { name: 'Owner', value: `<@${g.ownerId}>`, inline: true },
        { name: 'Members', value: String(g.memberCount), inline: true },
        { name: 'Channels', value: String(g.channels.cache.size), inline: true },
        { name: 'Roles', value: String(g.roles.cache.size), inline: true },
        { name: 'Boosts', value: String(g.premiumSubscriptionCount ?? 0), inline: true },
        { name: 'Created', value: `<t:${Math.floor(g.createdTimestamp / 1000)}:R>`, inline: true },
      );
    return interaction.reply({ embeds: [embed] });
  },
};
