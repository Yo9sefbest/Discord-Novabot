const { SlashCommandBuilder } = require('discord.js');
const { askCat } = require('../../utils/catChat');

const HELP_TAIL = '\n\n*Need a bot command? Try `/help`.*';

module.exports = {
  data: new SlashCommandBuilder()
    .setName('cat')
    .setDescription('Chat with NovaBot the cat')
    .addStringOption((option) => option
      .setName('message')
      .setDescription('What would you like to say to NovaBot?')
      .setRequired(true)
      .setMaxLength(1000)),
  async execute(interaction) {
    await interaction.deferReply();
    const question = interaction.options.getString('message', true);
    try {
      const answer = await askCat(question);
      const room = 2000 - HELP_TAIL.length;
      await interaction.editReply({
        content: `${answer.slice(0, room)}${HELP_TAIL}`,
        allowedMentions: { parse: [] },
      });
    } catch (error) {
      if (error.code === 'AI_NOT_CONFIGURED') {
        await interaction.editReply('Mrow? My local brain needs setting up first. Follow the “Optional cat AI” steps in the README, then try again. `/help` lists my other commands.');
        return;
      }
      if (error.name === 'TimeoutError' || error.name === 'AbortError') {
        await interaction.editReply('Mrrp, my thoughts are taking too long today. Check that Ollama is running and try again in a moment. `/help` has my other commands.');
        return;
      }
      console.error('[cat] local AI request failed:', error.message);
      await interaction.editReply('Hiss… I can’t reach my local AI right now. Check that Ollama is running and the model name is correct. `/help` has my other commands.');
    }
  },
};
