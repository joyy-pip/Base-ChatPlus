export function arrange(chats, prefs, { archivedView = false, searching = false } = {}) {
const flagged = chats.map((c) => ({ ...c, ...prefs[c.id] }));
const archivedCount = flagged.filter((c) => c.archived).length;
const visible = flagged
.filter((c) => searching || Boolean(c.archived) === archivedView)
.sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
return { visible, archivedCount };
}
