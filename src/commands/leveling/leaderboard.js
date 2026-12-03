const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const { db } = require('../../database');
const { levelFromXp } = require('../../utils/xp');
const { colors } = require('../../config');
const embeds = require('../../utils/embeds');

const MEDALS = ['🥇', '🥈', '🥉'];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('leaderboard').setDescription('Top 10 most active members')
    .setDMPermission(false),

  async execute(interaction) {
    const rows = db.prepare('SELECT user_id, xp FROM levels WHERE guild_id = ? ORDER BY xp DESC LIMIT 10').all(interaction.guild.id);
    if (!rows.length) return interaction.reply({ embeds: [embeds.info('Nobody has any XP yet.')], flags: MessageFlags.Ephemeral });
    const lines = rows.map((r, i) => `${MEDALS[i] ?? `**${i + 1}.**`} <@${r.user_id}> — Level **${levelFromXp(r.xp).level}** (${r.xp.toLocaleString()} XP)`);
    const embed = new EmbedBuilder().setColor(colors.primary).setTitle(`🏆 ${interaction.guild.name} Leaderboard`).setDescription(lines.join('\n'));
    return interaction.reply({ embeds: [embed] });
  },
};
