const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, MessageFlags } = require('discord.js');
const { db } = require('../../database');
const embeds = require('../../utils/embeds');
const config = require('../../config');
const { hierarchyError } = require('../../utils/permissions');
const { modLog } = require('../../utils/logger');
const { formatDuration } = require('../../utils/duration');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn').setDescription('Manage member warnings')
    .addSubcommand((s) => s.setName('add').setDescription('Warn a member')
      .addUserOption((o) => o.setName('user').setDescription('Member').setRequired(true))
      .addStringOption((o) => o.setName('reason').setDescription('Reason').setRequired(true)))
    .addSubcommand((s) => s.setName('list').setDescription('List warnings for a member')
      .addUserOption((o) => o.setName('user').setDescription('Member').setRequired(true)))
    .addSubcommand((s) => s.setName('remove').setDescription('Remove a warning by ID')
      .addIntegerOption((o) => o.setName('id').setDescription('Warning ID').setRequired(true)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .setDMPermission(false),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;

    if (sub === 'add') {
      const member = interaction.options.getMember('user');
      const reason = interaction.options.getString('reason');
      if (!member) return interaction.reply({ embeds: [embeds.error('That user is not in this server.')], flags: MessageFlags.Ephemeral });
      const err = hierarchyError(interaction, member);
      if (err) return interaction.reply({ embeds: [embeds.error(err)], flags: MessageFlags.Ephemeral });

      db.prepare('INSERT INTO warnings (guild_id, user_id, mod_id, reason, created_at) VALUES (?, ?, ?, ?, ?)')
        .run(guildId, member.id, interaction.user.id, reason, Date.now());
      const total = db.prepare('SELECT COUNT(*) AS c FROM warnings WHERE guild_id = ? AND user_id = ?').get(guildId, member.id).c;

      await member.user.send(`You were warned in **${interaction.guild.name}**: ${reason} (warning #${total})`).catch(() => {});
      await modLog(interaction.guild, { action: 'Warning', target: member.user, moderator: interaction.user, reason, color: 0xfee75c,
        extra: [{ name: 'Total warnings', value: String(total), inline: true }] });

      let note = '';
      if (total >= config.automod.warnsBeforeTimeout && member.moderatable) {
        try {
          await member.timeout(config.automod.timeoutMs, `Reached ${total} warnings`);
          note = `\n🔇 Auto-timed out for ${formatDuration(config.automod.timeoutMs)} (${total} warnings).`;
        } catch (error) {
          console.error('[warn:auto-timeout]', error);
          note = '\n⚠️ Automatic timeout failed; a moderator may need to apply it manually.';
        }
      }
      return interaction.reply({ embeds: [embeds.success(`Warned **${member.user.tag}** (#${total}) — ${reason}${note}`)] });
    }

    if (sub === 'list') {
      const user = interaction.options.getUser('user');
      const rows = db.prepare('SELECT * FROM warnings WHERE guild_id = ? AND user_id = ? ORDER BY id DESC LIMIT 15').all(guildId, user.id);
      if (!rows.length) return interaction.reply({ embeds: [embeds.info(`**${user.tag}** has no warnings. 🎉`)], flags: MessageFlags.Ephemeral });
      const embed = new EmbedBuilder().setColor(config.colors.warn).setTitle(`Warnings for ${user.tag}`)
        .setDescription(rows.map((w) => `**#${w.id}** • <t:${Math.floor(w.created_at / 1000)}:d> • by <@${w.mod_id}>\n${w.reason}`).join('\n\n'));
      return interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }

    if (sub === 'remove') {
      const id = interaction.options.getInteger('id');
      const res = db.prepare('DELETE FROM warnings WHERE id = ? AND guild_id = ?').run(id, guildId);
      return interaction.reply({
        embeds: [res.changes ? embeds.success(`Removed warning #${id}.`) : embeds.error(`No warning with ID #${id} found.`)],
        flags: MessageFlags.Ephemeral,
      });
    }
  },
};
