const {
  SlashCommandBuilder, PermissionFlagsBits, ChannelType, EmbedBuilder,
  ActionRowBuilder, ButtonBuilder, ButtonStyle,
  MessageFlags,
} = require('discord.js');
const { setSetting } = require('../../database');
const embeds = require('../../utils/embeds');
const { colors } = require('../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ticket').setDescription('Support ticket system')
    .addSubcommand((s) => s.setName('setup').setDescription('Post the ticket panel in a channel')
      .addChannelOption((o) => o.setName('channel').setDescription('Where to post the panel').addChannelTypes(ChannelType.GuildText).setRequired(true))
      .addRoleOption((o) => o.setName('staff_role').setDescription('Role that can see and manage tickets').setRequired(true))
      .addChannelOption((o) => o.setName('category').setDescription('Category to create tickets in').addChannelTypes(ChannelType.GuildCategory)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .setDMPermission(false),

  async execute(interaction) {
    const channel = interaction.options.getChannel('channel');
    const role = interaction.options.getRole('staff_role');
    const category = interaction.options.getChannel('category');

    setSetting(interaction.guild.id, 'ticket_staff_role', role.id);
    setSetting(interaction.guild.id, 'ticket_category', category?.id ?? null);

    const embed = new EmbedBuilder().setColor(colors.primary).setTitle('🎫 Support')
      .setDescription('Need help? Click the button below to open a private ticket with our staff team.');
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('ticket_open').setLabel('Open a ticket').setEmoji('🎫').setStyle(ButtonStyle.Primary),
    );
    await channel.send({ embeds: [embed], components: [row] });
    return interaction.reply({ embeds: [embeds.success(`Ticket panel posted in ${channel}.`)], flags: MessageFlags.Ephemeral });
  },
};
