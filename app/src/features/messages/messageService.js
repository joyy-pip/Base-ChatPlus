import { collection, deleteField, doc, increment, limit, onSnapshot, orderBy, query, serverTimestamp, updateDoc, writeBatch } from 'firebase/firestore';
import { db } from '../../services/firebase.js';

export function sendMessage(chatId, uid, text, replyTo, media) {
  const other = chatId.split('_').find((id) => id !== uid);
  const batch = writeBatch(db);
  batch.set(doc(collection(db, 'chats', chatId, 'messages')), { senderId: uid, type: media ? (media.once ? 'once' : media.live ? 'live' : media.name ? 'file' : media.duration ? 'audio' : 'image') : 'text', text, ...(media && { media }), createdAt: serverTimestamp(), ...(replyTo && { replyTo }) });
  batch.update(doc(db, 'chats', chatId), { lastMessage: { text: text.slice(0, 100), senderId: uid }, updatedAt: serverTimestamp() });
  batch.update(doc(db, 'chats', chatId, 'members', other), { unreadCount: increment(1) });
  return batch.commit();
}

export function watchMessages(chatId, count, onData, onError) {
  const q = query(collection(db, 'chats', chatId, 'messages'), orderBy('createdAt', 'desc'), limit(count));
  return onSnapshot(q, { includeMetadataChanges: true }, (snap) => {
    onData(snap.docs.map((d) => ({
      id: d.id,
      ...d.data({ serverTimestamps: 'estimate' }),
      pending: d.metadata.hasPendingWrites,
    })).reverse());
  }, onError);
}

export const markRead = (chatId, uid) => updateDoc(doc(db, 'chats', chatId, 'members', uid), { unreadCount: 0, lastReadAt: serverTimestamp(), lastDeliveredAt: serverTimestamp() }).catch(() => {});

export const watchMember = (chatId, uid, onData) =>
  onSnapshot(doc(db, 'chats', chatId, 'members', uid), (snap) => onData(snap.data()), () => {});

export const react = (chatId, messageId, uid, emoji) =>
  updateDoc(doc(db, 'chats', chatId, 'messages', messageId), { [`reactions.${uid}`]: emoji ?? deleteField() });

export function deleteMessage(chatId, messageId, uid, isLast) {
  const batch = writeBatch(db);
  batch.update(doc(db, 'chats', chatId, 'messages', messageId), { text: '', deletedAt: serverTimestamp() });
  if (isLast) {
    batch.update(doc(db, 'chats', chatId), { lastMessage: { text: 'Pesan dihapus', senderId: uid }, updatedAt: serverTimestamp() });
  }
  return batch.commit();
}
