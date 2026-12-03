const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const embeds = require('../../utils/embeds');
const { hierarchyError } = require('../../utils/permissions');
const { parseDuration, formatDuration } = require('../../utils/duration');
const { modLog } = require('../../utils/logger');

const MAX = 28 * 24 * 60 * 60 * 1000;

module.exports = {
  data: new SlashCommandBuilder()
    .setName('timeout').setDescription('Timeout (mute) a member, or remove a timeout')
    .addSubcommand((s) => s.setName('add').setDescription('Timeout a member')
      .addUserOption((o) => o.setName('user').setDescription('Member').setRequired(true))
      .addStringOption((o) => o.setName('duration').setDescription('e.g. 10m, 2h, 1d12h (max 28d)').setRequired(true))
      .addStringOption((o) => o.setName('reason').setDescription('Reason')))
    .addSubcommand((s) => s.setName('remove').setDescription('Remove a timeout')
      .addUserOption((o) => o.setName('user').setDescription('Member').setRequired(true)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .setDMPermission(false),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const member = interaction.options.getMember('user');
    if (!member) return interaction.reply({ embeds: [embeds.error('That user is not in this server.')], flags: MessageFlags.Ephemeral });
    const err = hierarchyError(interaction, member);
    if (err) return interaction.reply({ embeds: [embeds.error(err)], flags: MessageFlags.Ephemeral });

    if (sub === 'remove') {
      await member.timeout(null);
      await modLog(interaction.guild, { action: 'Timeout removed', target: member.user, moderator: interaction.user, color: 0x57f287 });
      return interaction.reply({ embeds: [embeds.success(`Removed timeout from **${member.user.tag}**.`)] });
    }

    const ms = parseDuration(interaction.options.getString('duration'));
    const reason = interaction.options.getString('reason') ?? 'No reason provided';
    if (!ms || ms > MAX) return interaction.reply({ embeds: [embeds.error('Invalid duration. Use things like `10m`, `2h`, `1d` (max 28d).')], flags: MessageFlags.Ephemeral });

    await member.timeout(ms, `${interaction.user.tag}: ${reason}`);
    await modLog(interaction.guild, {
      action: 'Timeout', target: member.user, moderator: interaction.user, reason, color: 0xfee75c,
      extra: [{ name: 'Duration', value: formatDuration(ms), inline: true }],
    });
    return interaction.reply({ embeds: [embeds.success(`Timed out **${member.user.tag}** for ${formatDuration(ms)} — ${reason}`)] });
  },
};
