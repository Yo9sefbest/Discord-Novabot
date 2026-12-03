const { Events, PermissionFlagsBits } = require('discord.js');
const { db, getSettings } = require('../database');
const config = require('../config');
const { addXp } = require('../utils/xp');
const { sendLog } = require('../utils/logger');
const { EmbedBuilder } = require('discord.js');

const INVITE_RE = /(discord\.gg|discord(app)?\.com\/invite)\/[\w-]+/i;
const cooldowns = new Map();

async function automod(message, settings) {
  if (message.member.permissions.has(PermissionFlagsBits.ManageMessages)) return false;

  let reason = null;
  if (INVITE_RE.test(message.content)) reason = 'Posting invite links';
  else if (message.mentions.users.size > config.automod.maxMentions) reason = 'Mention spam';
  if (!reason) return false;

  await message.delete().catch(() => {});
  const notice = await message.channel.send(`${message.author}, your message was removed: **${reason}**.`).catch(() => null);
  setTimeout(() => notice?.delete().catch(() => {}), 6000);
  await sendLog(message.guild, new EmbedBuilder().setColor(config.colors.warn).setTitle('🛡️ Automod')
    .addFields({ name: 'User', value: `${message.author} (${message.author.id})`, inline: true },
      { name: 'Reason', value: reason, inline: true }, { name: 'Channel', value: `${message.channel}`, inline: true })
    .setTimestamp());
  return true;
}

async function applyLevelRoles(member, level) {
  const rows = db.prepare('SELECT role_id FROM level_roles WHERE guild_id = ? AND level <= ?').all(member.guild.id, level);
  const toAdd = rows.map((r) => r.role_id).filter((id) => !member.roles.cache.has(id));
  if (toAdd.length) await member.roles.add(toAdd, 'Level reward').catch(() => {});
}

module.exports = {
  name: Events.MessageCreate,
  async execute(message) {
    if (message.author.bot || !message.inGuild() || !message.member) return;
    const settings = getSettings(message.guild.id);

    if (settings.automod && (await automod(message, settings))) return;

    // --- XP ---
    const key = `${message.guild.id}:${message.author.id}`;
    const last = cooldowns.get(key) ?? 0;
    if (Date.now() - last < config.xp.cooldownMs) return;
    cooldowns.set(key, Date.now());

    const { min, max } = config.xp;
    const { oldLevel, newLevel } = addXp(message.guild.id, message.author.id, Math.floor(Math.random() * (max - min + 1)) + min);

    if (newLevel > oldLevel) {
      const channel = (settings.level_channel && message.guild.channels.cache.get(settings.level_channel)) || message.channel;
      await channel.send(`🎉 ${message.author} just reached **level ${newLevel}**!`).catch(() => {});
      await applyLevelRoles(message.member, newLevel);
    }
  },
};
