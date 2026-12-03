const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dir = path.join(__dirname, '..', 'data');
fs.mkdirSync(dir, { recursive: true });

const db = new Database(path.join(dir, 'bot.db'));
db.pragma('journal_mode = WAL');

db.exec(`
CREATE TABLE IF NOT EXISTS guild_settings (
  guild_id TEXT PRIMARY KEY,
  log_channel TEXT,
  welcome_channel TEXT,
  welcome_message TEXT DEFAULT 'Welcome {user} to **{server}**! You are member #{count} 🎉',
  autorole TEXT,
  starboard_channel TEXT,
  starboard_threshold INTEGER DEFAULT 3,
  level_channel TEXT,
  automod INTEGER DEFAULT 0,
  ticket_category TEXT,
  ticket_staff_role TEXT
);
CREATE TABLE IF NOT EXISTS levels (
  guild_id TEXT, user_id TEXT, xp INTEGER DEFAULT 0, messages INTEGER DEFAULT 0,
  PRIMARY KEY (guild_id, user_id)
);
CREATE TABLE IF NOT EXISTS level_roles (
  guild_id TEXT, level INTEGER, role_id TEXT,
  PRIMARY KEY (guild_id, level)
);
CREATE TABLE IF NOT EXISTS warnings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT, user_id TEXT, mod_id TEXT, reason TEXT, created_at INTEGER
);
CREATE TABLE IF NOT EXISTS giveaways (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT, channel_id TEXT, message_id TEXT, host_id TEXT,
  prize TEXT, winners INTEGER, ends_at INTEGER, ended INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS giveaway_entries (
  giveaway_id INTEGER, user_id TEXT,
  PRIMARY KEY (giveaway_id, user_id)
);
CREATE TABLE IF NOT EXISTS reminders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT, channel_id TEXT, message TEXT, remind_at INTEGER
);
CREATE TABLE IF NOT EXISTS starboard (
  guild_id TEXT, message_id TEXT, star_message_id TEXT,
  PRIMARY KEY (guild_id, message_id)
);
CREATE TABLE IF NOT EXISTS replay_nominations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  channel_id TEXT NOT NULL,
  message_id TEXT NOT NULL,
  nominator_id TEXT NOT NULL,
  note TEXT,
  created_at INTEGER NOT NULL,
  UNIQUE (guild_id, channel_id, message_id)
);
CREATE TABLE IF NOT EXISTS replay_votes (
  nomination_id INTEGER NOT NULL,
  user_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (nomination_id, user_id)
);
`);

const SETTING_KEYS = new Set([
  'log_channel', 'welcome_channel', 'welcome_message', 'autorole', 'starboard_channel',
  'starboard_threshold', 'level_channel', 'automod', 'ticket_category', 'ticket_staff_role',
]);

function getSettings(guildId) {
  db.prepare('INSERT OR IGNORE INTO guild_settings (guild_id) VALUES (?)').run(guildId);
  return db.prepare('SELECT * FROM guild_settings WHERE guild_id = ?').get(guildId);
}

function setSetting(guildId, key, value) {
  if (!SETTING_KEYS.has(key)) throw new Error(`Invalid setting key: ${key}`);
  getSettings(guildId);
  db.prepare(`UPDATE guild_settings SET ${key} = ? WHERE guild_id = ?`).run(value, guildId);
}

module.exports = { db, getSettings, setSetting };
