import { collection, doc, getDoc, onSnapshot, orderBy, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import { db } from '../../services/firebase.js';

export function watchChats(uid, onData, onError) {
  const q = query(collection(db, 'chats'), where('memberIds', 'array-contains', uid), orderBy('updatedAt', 'desc'));
  let version = 0;
  return onSnapshot(q, async (snap) => {
    const mine = ++version;
    try {
      const chats = await Promise.all(snap.docs.map(async (chat) => {
        const data = chat.data();
        const other = data.memberIds.find((id) => id !== uid);
        const [user, member] = await Promise.all([
          getDoc(doc(db, 'users', other)),
          getDoc(doc(db, 'chats', chat.id, 'members', uid)),
        ]);
        if (member.data()?.unreadCount > 0 && data.lastMessage?.senderId !== uid) {
          updateDoc(member.ref, { lastDeliveredAt: serverTimestamp() }).catch(() => {});
        }
        return {
          id: chat.id,
          name: user.data()?.displayName ?? 'Pengguna',
          uid: other,
          photoPath: user.data()?.photoPath ?? null,
          last: data.lastMessage?.text ?? 'Belum ada pesan',
          unread: member.data()?.unreadCount ?? 0,
        };
      }));
      if (mine === version) onData(chats);
    } catch (error) {
      onError(error);
    }
  }, onError);
}
