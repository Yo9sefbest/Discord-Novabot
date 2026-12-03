async function deliverReminder(client, reminder) {
  const content = `⏰ <@${reminder.user_id}> reminder: **${reminder.message}**`;
  const channel = await client.channels.fetch(reminder.channel_id).catch(() => null);
  const channelMessage = channel?.isTextBased()
    ? await channel.send(content).catch(() => null)
    : null;
  if (channelMessage) return true;

  const user = await client.users.fetch(reminder.user_id).catch(() => null);
  const directMessage = await user?.send(`⏰ Reminder: **${reminder.message}**`).catch(() => null);
  return Boolean(directMessage);
}

module.exports = { deliverReminder };
