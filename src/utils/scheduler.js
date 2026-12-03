const { db } = require('../database');
const { endGiveaway } = require('./giveaways');

/** Polls every 15s for due giveaways and reminders (persisted in SQLite, so they survive restarts). */
function startScheduler(client) {
  const tick = async () => {
    const now = Date.now();

    for (const g of db.prepare('SELECT * FROM giveaways WHERE ended = 0 AND ends_at <= ?').all(now)) {
      await endGiveaway(client, g).catch((e) => console.error('[scheduler:giveaway]', e));
    }

    for (const r of db.prepare('SELECT * FROM reminders WHERE remind_at <= ?').all(now)) {
      db.prepare('DELETE FROM reminders WHERE id = ?').run(r.id);
      const content = `⏰ <@${r.user_id}> reminder: **${r.message}**`;
      const channel = await client.channels.fetch(r.channel_id).catch(() => null);
      const sent = channel?.isTextBased() ? await channel.send(content).catch(() => null) : null;
      if (!sent) {
        const user = await client.users.fetch(r.user_id).catch(() => null);
        await user?.send(`⏰ Reminder: **${r.message}**`).catch(() => {});
      }
    }
  };
  setInterval(() => tick().catch((e) => console.error('[scheduler]', e)), 15_000);
}

module.exports = { startScheduler };
