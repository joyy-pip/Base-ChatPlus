export function newMessages(chats, prefs) {
  return (chats ?? []).filter((c) => !prefs[c.id]?.archived).reduce((n, c) => n + (Number(c.unread) || 0), 0);
}
