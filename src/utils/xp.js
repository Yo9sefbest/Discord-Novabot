const { db } = require('../database');

/** XP needed to go from `level` to `level + 1` (MEE6-style curve). */
const xpForLevel = (level) => 5 * level * level + 50 * level + 100;

function levelFromXp(totalXp) {
  let level = 0, remaining = totalXp;
  while (remaining >= xpForLevel(level)) { remaining -= xpForLevel(level); level++; }
  return { level, current: remaining, needed: xpForLevel(level) };
}

function addXp(guildId, userId, amount) {
  const before = db.prepare('SELECT xp FROM levels WHERE guild_id = ? AND user_id = ?').get(guildId, userId)?.xp ?? 0;
  db.prepare(`INSERT INTO levels (guild_id, user_id, xp, messages) VALUES (?, ?, ?, 1)
    ON CONFLICT(guild_id, user_id) DO UPDATE SET xp = xp + excluded.xp, messages = messages + 1`)
    .run(guildId, userId, amount);
  const after = before + amount;
  return { oldLevel: levelFromXp(before).level, newLevel: levelFromXp(after).level, xp: after };
}

function getRank(guildId, userId) {
  const row = db.prepare('SELECT xp, messages FROM levels WHERE guild_id = ? AND user_id = ?').get(guildId, userId);
  if (!row) return null;
  const position = db.prepare('SELECT COUNT(*) AS c FROM levels WHERE guild_id = ? AND xp > ?').get(guildId, row.xp).c + 1;
  return { ...row, position, ...levelFromXp(row.xp) };
}

function progressBar(current, total, size = 12) {
  const filled = Math.round((current / total) * size);
  return '▰'.repeat(filled) + '▱'.repeat(size - filled);
}

module.exports = { xpForLevel, levelFromXp, addXp, getRank, progressBar };
