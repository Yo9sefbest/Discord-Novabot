const { SlashCommandBuilder, EmbedBuilder, MessageFlags, PermissionFlagsBits } = require('discord.js');
const { db } = require('../../database');
const { colors } = require('../../config');
const embeds = require('../../utils/embeds');
const { parseMessageLink } = require('../../utils/messageLink');

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_HIGHLIGHTS = 5;
const cleanMentions = { parse: [] };

function currentWeekNominations(guildId) {
  return db.prepare(`
    SELECT n.*, COUNT(v.user_id) AS votes
    FROM replay_nominations n
    LEFT JOIN replay_votes v ON v.nomination_id = n.id
    WHERE n.guild_id = ? AND n.created_at >= ?
    GROUP BY n.id
    ORDER BY votes DESC, n.created_at DESC
    LIMIT 25
  `).all(guildId, Date.now() - WEEK_MS);
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('replay').setDescription('Collect and share this server’s best moments')
    .addSubcommand((s) => s.setName('nominate').setDescription('Nominate a public server message for Nova Replay')
      .addStringOption((o) => o.setName('message').setDescription('Link to the message you want to nominate').setRequired(true))
      .addStringOption((o) => o.setName('reason').setDescription('Why this moment stood out').setMaxLength(180)))
    .addSubcommand((s) => s.setName('vote').setDescription('Vote for a nominated moment')
      .addIntegerOption((o) => o.setName('id').setDescription('Nomination ID from /replay list').setMinValue(1).setRequired(true)))
    .addSubcommand((s) => s.setName('list').setDescription('See this week’s nominated moments'))
    .addSubcommand((s) => s.setName('recap').setDescription('Publish this week’s top moments (server managers only)'))
    .setDMPermission(false),

  async execute(interaction) {
    const guildId = interaction.guildId;
    const subcommand = interaction.options.getSubcommand();
    const weekStart = Date.now() - WEEK_MS;

    if (subcommand === 'nominate') {
      const link = parseMessageLink(interaction.options.getString('message'));
      if (!link) {
        return interaction.reply({
          embeds: [embeds.error('Use a Discord message link, such as `https://discord.com/channels/server/channel/message`.')],
          flags: MessageFlags.Ephemeral,
        });
      }
      if (link.guildId !== guildId) {
        return interaction.reply({ embeds: [embeds.error('That message needs to be from this server.')], flags: MessageFlags.Ephemeral });
      }

      const channel = await interaction.guild.channels.fetch(link.channelId).catch(() => null);
      if (!channel?.isTextBased() || !channel.messages) {
        return interaction.reply({ embeds: [embeds.error('I can’t access that text channel.')], flags: MessageFlags.Ephemeral });
      }
      const everyoneCanView = channel.permissionsFor(interaction.guild.roles.everyone)?.has(PermissionFlagsBits.ViewChannel);
      const memberCanView = channel.permissionsFor(interaction.member)?.has(PermissionFlagsBits.ViewChannel);
      if (!everyoneCanView || !memberCanView) {
        return interaction.reply({ embeds: [embeds.error('Nova Replay only accepts messages from channels visible to the whole server.')], flags: MessageFlags.Ephemeral });
      }

      const message = await channel.messages.fetch(link.messageId).catch(() => null);
      if (!message || message.author.bot) {
        return interaction.reply({ embeds: [embeds.error('I couldn’t find that message, or it was posted by a bot.')], flags: MessageFlags.Ephemeral });
      }

      const result = db.prepare(`
        INSERT OR IGNORE INTO replay_nominations
          (guild_id, channel_id, message_id, nominator_id, note, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(guildId, link.channelId, link.messageId, interaction.user.id,
        interaction.options.getString('reason')?.trim() || null, Date.now());

      if (!result.changes) {
        return interaction.reply({ embeds: [embeds.info('That message has already been nominated.')], flags: MessageFlags.Ephemeral });
      }
      return interaction.reply({ embeds: [embeds.success('Moment nominated! Use `/replay list` to see it and vote.')], flags: MessageFlags.Ephemeral });
    }

    if (subcommand === 'vote') {
      const id = interaction.options.getInteger('id');
      const nomination = db.prepare(`
        SELECT id FROM replay_nominations WHERE id = ? AND guild_id = ? AND created_at >= ?
      `).get(id, guildId, weekStart);
      if (!nomination) {
        return interaction.reply({ embeds: [embeds.error('That nomination isn’t in this week’s recap.')], flags: MessageFlags.Ephemeral });
      }

      const result = db.prepare('INSERT OR IGNORE INTO replay_votes (nomination_id, user_id, created_at) VALUES (?, ?, ?)')
        .run(id, interaction.user.id, Date.now());
      const response = result.changes ? embeds.success('Vote counted!') : embeds.info('You’ve already voted for that moment.');
      return interaction.reply({ embeds: [response], flags: MessageFlags.Ephemeral });
    }

    const nominations = currentWeekNominations(guildId);
    if (subcommand === 'list') {
      if (!nominations.length) {
        return interaction.reply({ embeds: [embeds.info('No moments have been nominated yet. Use `/replay nominate` to add one.')], flags: MessageFlags.Ephemeral });
      }
      const lines = nominations.slice(0, 10).map((item) =>
        `**#${item.id} · ${item.votes} ${item.votes === 1 ? 'vote' : 'votes'}** — [open message](https://discord.com/channels/${guildId}/${item.channel_id}/${item.message_id})`,
      );
      return interaction.reply({ embeds: [embeds.info(lines.join('\n'))], flags: MessageFlags.Ephemeral });
    }

    if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageGuild)) {
      return interaction.reply({ embeds: [embeds.error('Only server managers can publish the weekly recap.')], flags: MessageFlags.Ephemeral });
    }
    if (!nominations.length) {
      return interaction.reply({ embeds: [embeds.info('No moments have been nominated this week yet.')], flags: MessageFlags.Ephemeral });
    }

    const fields = [];
    for (const item of nominations) {
      const channel = await interaction.guild.channels.fetch(item.channel_id).catch(() => null);
      const message = channel?.messages
        ? await channel.messages.fetch(item.message_id).catch(() => null)
        : null;
      if (!message) continue;

      const quote = (message.content || '(No text in this message)').slice(0, 650);
      const reason = item.note ? `\n**Why it stood out:** ${item.note}` : '';
      fields.push({
        name: `#${item.id} · ${item.votes} ${item.votes === 1 ? 'vote' : 'votes'}`,
        value: `${quote}\n[Jump to message](${message.url})${reason}\nNominated by <@${item.nominator_id}>`,
      });
      if (fields.length === MAX_HIGHLIGHTS) break;
    }

    if (!fields.length) {
      return interaction.reply({ embeds: [embeds.error('I couldn’t load any nominated messages. They may have been deleted or are no longer accessible.')], flags: MessageFlags.Ephemeral });
    }

    const recap = new EmbedBuilder()
      .setColor(colors.primary)
      .setTitle(`✨ ${interaction.guild.name} · Nova Replay`)
      .setDescription('This week’s moments, nominated by the community. Vote with `/replay vote` before next week’s recap.')
      .addFields(fields)
      .setFooter({ text: 'Nova Replay · Last 7 days' })
      .setTimestamp();
    return interaction.reply({ embeds: [recap], allowedMentions: cleanMentions });
  },
};
