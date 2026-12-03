const { EmbedBuilder } = require('discord.js');
const { colors } = require('../config');

const make = (color, text) => new EmbedBuilder().setColor(color).setDescription(text);

module.exports = {
  success: (t) => make(colors.success, `✅ ${t}`),
  error: (t) => make(colors.error, `❌ ${t}`),
  info: (t) => make(colors.primary, t),
  warn: (t) => make(colors.warn, `⚠️ ${t}`),
};
