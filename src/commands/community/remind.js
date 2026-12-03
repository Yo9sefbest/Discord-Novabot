const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { db } = require('../../database');
const embeds = require('../../utils/embeds');
const { parseDuration } = require('../../utils/duration');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('remind').setDescription('Set a reminder')
    .addSubcommand((s) => s.setName('me').setDescription('Remind me later')
      .addStringOption((o) => o.setName('in').setDescription('e.g. 10m, 2h, 1d').setRequired(true))
      .addStringOption((o) => o.setName('message').setDescription('What should I remind you about?').setRequired(true).setMaxLength(500)))
    .addSubcommand((s) => s.setName('list').setDescription('List your reminders'))
    .addSubcommand((s) => s.setName('cancel').setDescription('Cancel a reminder')
      .addIntegerOption((o) => o.setName('id').setDescription('Reminder ID').setRequired(true))),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'me') {
      const ms = parseDuration(interaction.options.getString('in'));
      if (!ms) return interaction.reply({ embeds: [embeds.error('Invalid time. Try `10m`, `2h`, `1d`.')], flags: MessageFlags.Ephemeral });
      const at = Date.now() + ms;
      const res = db.prepare('INSERT INTO reminders (user_id, channel_id, message, remind_at) VALUES (?, ?, ?, ?)')
        .run(interaction.user.id, interaction.channelId, interaction.options.getString('message'), at);
      return interaction.reply({ embeds: [embeds.success(`I'll remind you <t:${Math.floor(at / 1000)}:R> (ID **${res.lastInsertRowid}**).`)], flags: MessageFlags.Ephemeral });
    }
    if (sub === 'list') {
      const rows = db.prepare('SELECT * FROM reminders WHERE user_id = ? ORDER BY remind_at').all(interaction.user.id);
      return interaction.reply({
        embeds: [embeds.info(rows.length ? rows.map((r) => `**#${r.id}** • <t:${Math.floor(r.remind_at / 1000)}:R> • ${r.message}`).join('\n') : 'You have no reminders.')],
        flags: MessageFlags.Ephemeral,
      });
    }
    const id = interaction.options.getInteger('id');
    const res = db.prepare('DELETE FROM reminders WHERE id = ? AND user_id = ?').run(id, interaction.user.id);
    return interaction.reply({ embeds: [res.changes ? embeds.success('Reminder cancelled.') : embeds.error('Reminder not found.')], flags: MessageFlags.Ephemeral });
  },
};
