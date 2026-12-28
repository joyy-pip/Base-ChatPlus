import { readdir, unlink } from 'node:fs/promises';
import { join } from 'node:path';

export async function partnersOf(db, uid) {
  const chats = await db.collection('chats').where('memberIds', 'array-contains', uid).get();
  return new Set([uid, ...chats.docs.flatMap((d) => d.get('memberIds'))]);
}

export async function cleanupStories(db, folder, now = Date.now()) {
  const old = await db.collection('stories').where('expiresAt', '<=', now).get();
  const names = await readdir(folder).catch(() => []);
  for (const doc of old.docs) {
    if (names.includes(doc.id)) await unlink(join(folder, doc.id)).catch(() => {});
    await doc.ref.delete();
  }
}
