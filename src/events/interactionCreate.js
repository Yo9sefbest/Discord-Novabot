const { Events, MessageFlags } = require('discord.js');
const embeds = require('../utils/embeds');

async function fail(interaction, error) {
  console.error(`[interaction:${interaction.commandName ?? interaction.customId}]`, error);
  const payload = { embeds: [embeds.error('Something went wrong while running that.')], flags: MessageFlags.Ephemeral };
  if (interaction.replied || interaction.deferred) await interaction.followUp(payload).catch(() => {});
  else await interaction.reply(payload).catch(() => {});
}

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction, client) {
    try {
      if (interaction.isChatInputCommand()) {
        const command = client.commands.get(interaction.commandName);
        if (command) await command.execute(interaction);
      } else if (interaction.isButton()) {
        const button = client.buttons.get(interaction.customId);
        if (button) await button.execute(interaction);
      }
    } catch (error) {
      await fail(interaction, error);
    }
  },
};
