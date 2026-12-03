const test = require('node:test');
const assert = require('node:assert/strict');
const { parseMessageLink } = require('../src/utils/messageLink');

test('parses Discord message links', () => {
  assert.deepEqual(
    parseMessageLink('https://discord.com/channels/123/456/789'),
    { guildId: '123', channelId: '456', messageId: '789' },
  );
  assert.deepEqual(
    parseMessageLink('https://canary.discord.com/channels/123/456/789?x=1'),
    { guildId: '123', channelId: '456', messageId: '789' },
  );
});

test('rejects links outside Discord or without a server message path', () => {
  assert.equal(parseMessageLink('https://example.com/channels/123/456/789'), null);
  assert.equal(parseMessageLink('https://discord.com/channels/@me/456/789'), null);
  assert.equal(parseMessageLink('not a link'), null);
});
