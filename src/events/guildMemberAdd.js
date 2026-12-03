const { Events } = require('discord.js');
const { getSettings } = require('../database');

module.exports = {
  name: Events.GuildMemberAdd,
  async execute(member) {
    if (member.user.bot) return;
    const s = getSettings(member.guild.id);

    if (s.autorole) await member.roles.add(s.autorole, 'Autorole').catch(() => {});

    if (s.welcome_channel) {
      const channel = member.guild.channels.cache.get(s.welcome_channel);
      const text = s.welcome_message
        .replaceAll('{user}', member.toString())
        .replaceAll('{server}', member.guild.name)
        .replaceAll('{count}', String(member.guild.memberCount));
      await channel?.send(text).catch(() => {});
    }
  },
};
