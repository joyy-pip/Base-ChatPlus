export async function isBlocked(db, a, b) {
  const [x, y] = await db.getAll(db.doc(`users/${a}/blocks/${b}`), db.doc(`users/${b}/blocks/${a}`));
  return x.exists || y.exists;
}

export async function syncFriends(db, setFriends, a, b) {
  const chat = await db.doc(`chats/${[a, b].sort().join('_')}`).get();
  await setFriends(a, b, chat.exists && !(await isBlocked(db, a, b)));
}
