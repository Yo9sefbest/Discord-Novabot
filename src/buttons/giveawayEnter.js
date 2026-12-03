const { MessageFlags } = require('discord.js');
const { db } = require('../database');
const { buildGiveaway } = require('../utils/giveaways');

module.exports = {
  id: 'giveaway_enter',
  async execute(interaction) {
    const g = db.prepare('SELECT * FROM giveaways WHERE message_id = ?').get(interaction.message.id);
    if (!g || g.ended) return interaction.reply({ content: 'This giveaway has ended.', flags: MessageFlags.Ephemeral });

    const has = db.prepare('SELECT 1 FROM giveaway_entries WHERE giveaway_id = ? AND user_id = ?').get(g.id, interaction.user.id);
    if (has) db.prepare('DELETE FROM giveaway_entries WHERE giveaway_id = ? AND user_id = ?').run(g.id, interaction.user.id);
    else db.prepare('INSERT INTO giveaway_entries (giveaway_id, user_id) VALUES (?, ?)').run(g.id, interaction.user.id);

    const count = db.prepare('SELECT COUNT(*) AS c FROM giveaway_entries WHERE giveaway_id = ?').get(g.id).c;
    await interaction.update(buildGiveaway(g, count));
    await interaction.followUp({ content: has ? 'You left the giveaway.' : "You're in! 🍀 Good luck!", flags: MessageFlags.Ephemeral });
  },
};
