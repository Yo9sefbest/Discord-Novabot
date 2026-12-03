/** Returns an error string if the invoker/bot can't act on target, else null. */
function hierarchyError(interaction, target) {
  const { guild, member, user, client } = interaction;
  if (target.id === user.id) return "You can't do that to yourself.";
  if (target.id === client.user.id) return 'Nice try 😉';
  if (target.id === guild.ownerId) return "You can't target the server owner.";
  if (user.id !== guild.ownerId && member.roles.highest.position <= target.roles.highest.position)
    return 'That member has a role equal to or higher than yours.';
  if (guild.members.me.roles.highest.position <= target.roles.highest.position)
    return 'That member has a role equal to or higher than mine.';
  return null;
}

module.exports = { hierarchyError };
