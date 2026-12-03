const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const { getRank, progressBar } = require('../../utils/xp');
const embeds = require('../../utils/embeds');
const { colors } = require('../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rank').setDescription('Show your (or someone\'s) level and XP')
    .addUserOption((o) => o.setName('user').setDescription('Member to look up'))
    .setDMPermission(false),

  async execute(interaction) {
    const user = interaction.options.getUser('user') ?? interaction.user;
    const rank = getRank(interaction.guild.id, user.id);
    if (!rank) return interaction.reply({ embeds: [embeds.info(`${user} hasn't earned any XP yet. Start chatting!`)], flags: MessageFlags.Ephemeral });

    const embed = new EmbedBuilder()
      .setColor(colors.primary)
      .setAuthor({ name: user.username, iconURL: user.displayAvatarURL() })
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: 'Rank', value: `#${rank.position}`, inline: true },
        { name: 'Level', value: String(rank.level), inline: true },
        { name: 'Messages', value: String(rank.messages), inline: true },
        { name: `Progress to level ${rank.level + 1}`, value: `${progressBar(rank.current, rank.needed)}\n${rank.current} / ${rank.needed} XP` },
      );
    return interaction.reply({ embeds: [embed] });
  },
};
