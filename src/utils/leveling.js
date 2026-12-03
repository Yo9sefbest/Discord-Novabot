/** XP needed to go from `level` to `level + 1` (MEE6-style curve). */
const xpForLevel = (level) => 5 * level * level + 50 * level + 100;

function levelFromXp(totalXp) {
  let level = 0, remaining = totalXp;
  while (remaining >= xpForLevel(level)) { remaining -= xpForLevel(level); level++; }
  return { level, current: remaining, needed: xpForLevel(level) };
}

function progressBar(current, total, size = 12) {
  const filled = Math.max(0, Math.min(size, Math.round((current / total) * size)));
  return '▰'.repeat(filled) + '▱'.repeat(size - filled);
}

module.exports = { xpForLevel, levelFromXp, progressBar };
