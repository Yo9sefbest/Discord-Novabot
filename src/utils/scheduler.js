const { db } = require('../database');
const { endGiveaway } = require('./giveaways');
const { deliverReminder } = require('./reminderDelivery');

/** Polls every 15s for due giveaways and reminders (persisted in SQLite, so they survive restarts). */
function startScheduler(client) {
  const tick = async () => {
    const now = Date.now();

    for (const g of db.prepare('SELECT * FROM giveaways WHERE ended = 0 AND ends_at <= ?').all(now)) {
      await endGiveaway(client, g).catch((e) => console.error('[scheduler:giveaway]', e));
    }

    for (const r of db.prepare('SELECT * FROM reminders WHERE remind_at <= ?').all(now)) {
      const delivered = await deliverReminder(client, r);
      if (delivered) db.prepare('DELETE FROM reminders WHERE id = ?').run(r.id);
      else console.warn(`[scheduler:reminder] Could not deliver reminder ${r.id}; will retry.`);
    }
  };
  setInterval(() => tick().catch((e) => console.error('[scheduler]', e)), 15_000);
}

module.exports = { startScheduler };
