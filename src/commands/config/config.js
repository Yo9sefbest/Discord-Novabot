const { SlashCommandBuilder, PermissionFlagsBits, ChannelType, EmbedBuilder, MessageFlags } = require('discord.js');
const { getSettings, setSetting } = require('../../database');
const embeds = require('../../utils/embeds');
const { colors } = require('../../config');

const text = ChannelType.GuildText;
const channelOpt = (o, desc) => o.setName('channel').setDescription(desc).addChannelTypes(text);
const show = (id, type = 'channel') => (id ? (type === 'role' ? `<@&${id}>` : `<#${id}>`) : '*not set*');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('config').setDescription('Configure NovaBot for this server')
    .addSubcommand((s) => s.setName('logs').setDescription('Set the mod-log / audit channel (omit to disable)').addChannelOption((o) => channelOpt(o, 'Log channel')))
    .addSubcommand((s) => s.setName('welcome').setDescription('Set the welcome channel & message (omit channel to disable)')
      .addChannelOption((o) => channelOpt(o, 'Welcome channel'))
      .addStringOption((o) => o.setName('message').setDescription('Placeholders: {user} {server} {count}').setMaxLength(500)))
    .addSubcommand((s) => s.setName('autorole').setDescription('Role given to new members (omit to disable)').addRoleOption((o) => o.setName('role').setDescription('Role')))
    .addSubcommand((s) => s.setName('starboard').setDescription('Configure the starboard (omit channel to disable)')
      .addChannelOption((o) => channelOpt(o, 'Starboard channel'))
      .addIntegerOption((o) => o.setName('threshold').setDescription('⭐ needed (default 3)').setMinValue(1).setMaxValue(50)))
    .addSubcommand((s) => s.setName('levels').setDescription('Channel for level-up messages (omit = same channel as the message)').addChannelOption((o) => channelOpt(o, 'Level-up channel')))
    .addSubcommand((s) => s.setName('automod').setDescription('Toggle automod (invite links & mention spam)')
      .addBooleanOption((o) => o.setName('enabled').setDescription('Enable automod?').setRequired(true)))
    .addSubcommand((s) => s.setName('view').setDescription('Show current settings'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .setDMPermission(false),

  async execute(interaction) {
    const gid = interaction.guild.id;
    const sub = interaction.options.getSubcommand();
    const channel = interaction.options.getChannel('channel');
    const reply = (msg) => interaction.reply({ embeds: [embeds.success(msg)], flags: MessageFlags.Ephemeral });

    switch (sub) {
      case 'logs': setSetting(gid, 'log_channel', channel?.id ?? null); return reply(channel ? `Logs will go to ${channel}.` : 'Logging disabled.');
      case 'welcome': {
        setSetting(gid, 'welcome_channel', channel?.id ?? null);
        const msg = interaction.options.getString('message');
        if (msg) setSetting(gid, 'welcome_message', msg);
        return reply(channel ? `Welcome messages will go to ${channel}.` : 'Welcome messages disabled.');
      }
      case 'autorole': {
        const role = interaction.options.getRole('role');
        if (role && (role.managed || role.position >= interaction.guild.members.me.roles.highest.position))
          return interaction.reply({ embeds: [embeds.error("I can't assign that role (managed or above my highest role).")], flags: MessageFlags.Ephemeral });
        setSetting(gid, 'autorole', role?.id ?? null);
        return reply(role ? `New members will receive ${role}.` : 'Autorole disabled.');
      }
      case 'starboard':
        setSetting(gid, 'starboard_channel', channel?.id ?? null);
        setSetting(gid, 'starboard_threshold', interaction.options.getInteger('threshold') ?? 3);
        return reply(channel ? `Starboard enabled in ${channel}.` : 'Starboard disabled.');
      case 'levels': setSetting(gid, 'level_channel', channel?.id ?? null); return reply(channel ? `Level-ups will be announced in ${channel}.` : 'Level-ups will be announced in the message channel.');
      case 'automod': {
        const on = interaction.options.getBoolean('enabled');
        setSetting(gid, 'automod', on ? 1 : 0);
        return reply(`Automod ${on ? 'enabled' : 'disabled'}.`);
      }
      case 'view': {
        const s = getSettings(gid);
        const embed = new EmbedBuilder().setColor(colors.primary).setTitle('⚙️ NovaBot settings').addFields(
          { name: 'Logs', value: show(s.log_channel), inline: true },
          { name: 'Welcome', value: show(s.welcome_channel), inline: true },
          { name: 'Autorole', value: show(s.autorole, 'role'), inline: true },
          { name: 'Starboard', value: `${show(s.starboard_channel)} (⭐ ${s.starboard_threshold})`, inline: true },
          { name: 'Level-up channel', value: show(s.level_channel), inline: true },
          { name: 'Automod', value: s.automod ? 'On' : 'Off', inline: true },
          { name: 'Tickets', value: `staff ${show(s.ticket_staff_role, 'role')}`, inline: true },
        );
        return interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
      }
    }
  },
};
