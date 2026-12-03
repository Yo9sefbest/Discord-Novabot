const UNITS = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000, w: 604_800_000 };

/** "1h30m", "2d", "45s" -> milliseconds (or null if invalid) */
function parseDuration(input) {
  if (!input) return null;
  const value = input.trim();
  if (!value) return null;
  const re = /\s*(\d+)\s*([smhdw])/gi;
  let total = 0, matched = 0, m;
  while ((m = re.exec(value)) !== null) {
    total += Number(m[1]) * UNITS[m[2].toLowerCase()];
    matched += m[0].length;
  }
  return matched === value.length && total > 0 ? total : null;
}

function formatDuration(ms) {
  const parts = [];
  for (const [label, size] of [['d', UNITS.d], ['h', UNITS.h], ['m', UNITS.m], ['s', UNITS.s]]) {
    if (ms >= size) { parts.push(`${Math.floor(ms / size)}${label}`); ms %= size; }
  }
  return parts.join(' ') || '0s';
}

module.exports = { parseDuration, formatDuration };
