const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const embeds = require('../../utils/embeds');
const { colors } = require('../../config');

const NUMBERS = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣'];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('poll').setDescription('Create a poll')
    .addStringOption((o) => o.setName('question').setDescription('The question').setRequired(true).setMaxLength(250))
    .addStringOption((o) => o.setName('options').setDescription('Up to 9 options separated by | (leave empty for 👍/👎)').setMaxLength(800))
    .setDMPermission(false),

  async execute(interaction) {
    const question = interaction.options.getString('question');
    const raw = interaction.options.getString('options');
    const options = raw ? raw.split('|').map((o) => o.trim()).filter(Boolean) : [];
    if (options.length === 1 || options.length > 9)
      return interaction.reply({ embeds: [embeds.error('Provide between 2 and 9 options separated by `|`.')], flags: MessageFlags.Ephemeral });

    const embed = new EmbedBuilder().setColor(colors.primary).setTitle(`📊 ${question}`)
      .setFooter({ text: `Poll by ${interaction.user.username}`, iconURL: interaction.user.displayAvatarURL() });
    if (options.length) embed.setDescription(options.map((o, i) => `${NUMBERS[i]} ${o}`).join('\n\n'));

    const msg = await interaction.reply({ embeds: [embed], fetchReply: true });
    const reactions = options.length ? NUMBERS.slice(0, options.length) : ['👍', '👎'];
    for (const r of reactions) await msg.react(r).catch(() => {});
  },
};
