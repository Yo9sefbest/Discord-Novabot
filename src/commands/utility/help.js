const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const { colors } = require('../../config');

const ICONS = { moderation: '🔨', leveling: '📈', community: '🎉', utility: '🧰', config: '⚙️' };

module.exports = {
  data: new SlashCommandBuilder().setName('help').setDescription('List all commands'),
  async execute(interaction) {
    const groups = {};
    for (const cmd of interaction.client.commands.values()) (groups[cmd.category] ??= []).push(cmd);
    const embed = new EmbedBuilder().setColor(colors.primary).setTitle('NovaBot — Commands')
      .setDescription('Mrow! Pick a command below, or chat with me using `/cat`. Type `/` in Discord to see each command’s options.');
    for (const [cat, cmds] of Object.entries(groups))
      embed.addFields({ name: `${ICONS[cat] ?? '📦'} ${cat[0].toUpperCase()}${cat.slice(1)}`, value: cmds.map((c) => `\`/${c.data.name}\` — ${c.data.description}`).join('\n') });
    return interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  },
};
