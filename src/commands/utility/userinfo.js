const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { colors } = require('../../config');

module.exports = {
  data: new SlashCommandBuilder().setName('userinfo').setDescription('Info about a member')
    .addUserOption((o) => o.setName('user').setDescription('Member')).setDMPermission(false),
  async execute(interaction) {
    const member = interaction.options.getMember('user') ?? interaction.member;
    const roles = member.roles.cache.filter((r) => r.id !== interaction.guild.id).sort((a, b) => b.position - a.position).map((r) => r.toString());
    const embed = new EmbedBuilder().setColor(member.displayColor || colors.primary)
      .setAuthor({ name: member.user.tag, iconURL: member.user.displayAvatarURL() })
      .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: 'ID', value: member.id, inline: true },
        { name: 'Account created', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true },
        { name: 'Joined server', value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`, inline: true },
        { name: `Roles (${roles.length})`, value: roles.slice(0, 20).join(' ') || 'None' },
      );
    return interaction.reply({ embeds: [embed] });
  },
};
