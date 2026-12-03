const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { db } = require('../../database');
const embeds = require('../../utils/embeds');
const { parseDuration } = require('../../utils/duration');
const { buildGiveaway, endGiveaway } = require('../../utils/giveaways');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('giveaway').setDescription('Run giveaways with a click-to-enter button')
    .addSubcommand((s) => s.setName('start').setDescription('Start a giveaway')
      .addStringOption((o) => o.setName('prize').setDescription('What are you giving away?').setRequired(true))
      .addStringOption((o) => o.setName('duration').setDescription('e.g. 30m, 2h, 7d').setRequired(true))
      .addIntegerOption((o) => o.setName('winners').setDescription('Number of winners (default 1)').setMinValue(1).setMaxValue(20)))
    .addSubcommand((s) => s.setName('end').setDescription('End a giveaway now')
      .addIntegerOption((o) => o.setName('id').setDescription('Giveaway ID').setRequired(true)))
    .addSubcommand((s) => s.setName('reroll').setDescription('Pick new winners for an ended giveaway')
      .addIntegerOption((o) => o.setName('id').setDescription('Giveaway ID').setRequired(true)))
    .addSubcommand((s) => s.setName('list').setDescription('List active giveaways'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .setDMPermission(false),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;

    if (sub === 'start') {
      const ms = parseDuration(interaction.options.getString('duration'));
      if (!ms || ms < 10_000) return interaction.reply({ embeds: [embeds.error('Invalid duration (min 10s). Try `30m`, `2h`, `7d`.')], flags: MessageFlags.Ephemeral });
      const g = {
        guild_id: guildId, channel_id: interaction.channel.id, host_id: interaction.user.id,
        prize: interaction.options.getString('prize'),
        winners: interaction.options.getInteger('winners') ?? 1,
        ends_at: Date.now() + ms,
      };
      const res = db.prepare('INSERT INTO giveaways (guild_id, channel_id, message_id, host_id, prize, winners, ends_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(g.guild_id, g.channel_id, '', g.host_id, g.prize, g.winners, g.ends_at);
      const msg = await interaction.channel.send(buildGiveaway(g, 0));
      db.prepare('UPDATE giveaways SET message_id = ? WHERE id = ?').run(msg.id, res.lastInsertRowid);
      return interaction.reply({ embeds: [embeds.success(`Giveaway started! ID: **${res.lastInsertRowid}**`)], flags: MessageFlags.Ephemeral });
    }

    if (sub === 'list') {
      const rows = db.prepare('SELECT * FROM giveaways WHERE guild_id = ? AND ended = 0 ORDER BY ends_at').all(guildId);
      return interaction.reply({
        embeds: [embeds.info(rows.length ? rows.map((r) => `**#${r.id}** • ${r.prize} • ends <t:${Math.floor(r.ends_at / 1000)}:R>`).join('\n') : 'No active giveaways.')],
        flags: MessageFlags.Ephemeral,
      });
    }

    const id = interaction.options.getInteger('id');
    const g = db.prepare('SELECT * FROM giveaways WHERE id = ? AND guild_id = ?').get(id, guildId);
    if (!g) return interaction.reply({ embeds: [embeds.error('Giveaway not found.')], flags: MessageFlags.Ephemeral });

    if (sub === 'end') {
      if (g.ended) return interaction.reply({ embeds: [embeds.error('That giveaway already ended. Use `reroll`.')], flags: MessageFlags.Ephemeral });
      await endGiveaway(interaction.client, g);
      return interaction.reply({ embeds: [embeds.success('Giveaway ended.')], flags: MessageFlags.Ephemeral });
    }
    if (sub === 'reroll') {
      if (!g.ended) return interaction.reply({ embeds: [embeds.error('That giveaway is still running.')], flags: MessageFlags.Ephemeral });
      await endGiveaway(interaction.client, g, { reroll: true });
      return interaction.reply({ embeds: [embeds.success('Rerolled!')], flags: MessageFlags.Ephemeral });
    }
  },
};
