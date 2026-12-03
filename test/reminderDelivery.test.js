const test = require('node:test');
const assert = require('node:assert/strict');
const { deliverReminder } = require('../src/utils/reminderDelivery');

const reminder = { user_id: 'user-1', channel_id: 'channel-1', message: 'take a break' };

test('delivers a reminder in its original text channel', async () => {
  const client = {
    channels: { fetch: async () => ({ isTextBased: () => true, send: async () => ({ id: 'message-1' }) }) },
    users: { fetch: async () => { throw new Error('DM fallback should not be needed'); } },
  };
  assert.equal(await deliverReminder(client, reminder), true);
});

test('falls back to a direct message when the channel is unavailable', async () => {
  let sentToUser = false;
  const client = {
    channels: { fetch: async () => null },
    users: { fetch: async () => ({ send: async () => { sentToUser = true; return { id: 'dm-1' }; } }) },
  };
  assert.equal(await deliverReminder(client, reminder), true);
  assert.equal(sentToUser, true);
});

test('reports failure when neither channel nor direct message works', async () => {
  const client = {
    channels: { fetch: async () => { throw new Error('channel unavailable'); } },
    users: { fetch: async () => ({ send: async () => { throw new Error('DMs disabled'); } }) },
  };
  assert.equal(await deliverReminder(client, reminder), false);
});
