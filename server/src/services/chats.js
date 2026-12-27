import { FieldValue } from 'firebase-admin/firestore';

const fail = (status, code, message) => Object.assign(new Error(message), { status, code });

export async function openPrivateChat(db, uid, username) {
  const name = typeof username === 'string' ? username.toLowerCase() : '';
  if (!/^[a-z0-9_]{3,20}$/.test(name)) throw fail(400, 'invalid-input', 'Username tidak valid');
  const other = (await db.doc(`usernames/${name}`).get()).get('uid');
  if (!other) throw fail(404, 'user-not-found', 'Pengguna tidak ditemukan');
  if (other === uid) throw fail(400, 'self-chat', 'Tidak bisa chat dengan diri sendiri');
  if (!(await db.doc(`users/${uid}`).get()).exists) throw fail(404, 'no-profile', 'Profil belum dibuat');

  const memberIds = [uid, other].sort();
  const chatId = memberIds.join('_');
  const chat = db.doc(`chats/${chatId}`);
  const created = await db.runTransaction(async (tx) => {
    if ((await tx.get(chat)).exists) return false;
    const now = FieldValue.serverTimestamp();
    tx.set(chat, { type: 'private', memberIds, lastMessage: null, createdAt: now, updatedAt: now });
    for (const id of memberIds) {
      tx.set(chat.collection('members').doc(id), { role: 'member', unreadCount: 0, lastDeliveredAt: null, lastReadAt: null });
    }
    return true;
  });
  return { chatId, created };
}
