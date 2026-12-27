export function filterChats(chats, query) {
  const q = query.trim().toLowerCase();
  return chats.filter((c) => c.name.toLowerCase().includes(q));
}
