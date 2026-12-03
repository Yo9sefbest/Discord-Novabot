const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { db } = require('../../database');
const embeds = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('levelrole').setDescription('Give a role automatically when members reach a level')
    .addSubcommand((s) => s.setName('add').setDescription('Add a level reward')
      .addIntegerOption((o) => o.setName('level').setDescription('Level required').setMinValue(1).setRequired(true))
      .addRoleOption((o) => o.setName('role').setDescription('Role to give').setRequired(true)))
    .addSubcommand((s) => s.setName('remove').setDescription('Remove a level reward')
      .addIntegerOption((o) => o.setName('level').setDescription('Level').setMinValue(1).setRequired(true)))
    .addSubcommand((s) => s.setName('list').setDescription('List level rewards'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .setDMPermission(false),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;

    if (sub === 'add') {
      const level = interaction.options.getInteger('level');
      const role = interaction.options.getRole('role');
      if (role.managed || role.position >= interaction.guild.members.me.roles.highest.position)
        return interaction.reply({ embeds: [embeds.error("I can't assign that role (it's managed or above my highest role).")], flags: MessageFlags.Ephemeral });
      db.prepare('INSERT OR REPLACE INTO level_roles (guild_id, level, role_id) VALUES (?, ?, ?)').run(guildId, level, role.id);
      return interaction.reply({ embeds: [embeds.success(`Members reaching **level ${level}** will get ${role}.`)] });
    }
    if (sub === 'remove') {
      const level = interaction.options.getInteger('level');
      const res = db.prepare('DELETE FROM level_roles WHERE guild_id = ? AND level = ?').run(guildId, level);
      return interaction.reply({ embeds: [res.changes ? embeds.success(`Removed reward for level ${level}.`) : embeds.error('No reward at that level.')], flags: MessageFlags.Ephemeral });
    }
    const rows = db.prepare('SELECT level, role_id FROM level_roles WHERE guild_id = ? ORDER BY level').all(guildId);
    return interaction.reply({
      embeds: [embeds.info(rows.length ? rows.map((r) => `Level **${r.level}** → <@&${r.role_id}>`).join('\n') : 'No level rewards set. Use `/levelrole add`.')],
      flags: MessageFlags.Ephemeral,
    });
  },
};
