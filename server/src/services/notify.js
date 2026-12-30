async function push(db, send, uid, message) {
  const devices = await db.collection('devices').where('uid', '==', uid).get();
  if (devices.empty) return;
  const tokens = devices.docs.map((d) => d.id);
  const result = await send({ tokens, ...message });
  await Promise.all(result.responses.map((r, i) => (
    r.error?.code === 'messaging/registration-token-not-registered' ? devices.docs[i].ref.delete() : null)));
}

const nameOf = async (db, uid) => (await db.doc(`users/${uid}`).get()).get('displayName') ?? 'Pengguna';

export async function notifyMessage(db, send, chatId, chat) {
  const last = chat.lastMessage;
  if (!last || last.text === 'Pesan dihapus' || !chat.memberIds.includes(last.senderId)) return;
  const name = await nameOf(db, last.senderId);
  for (const uid of chat.memberIds.filter((id) => id !== last.senderId)) {
const pref = await db.doc(`users/${uid}/chatPrefs/${chatId}`).get();
if (pref.get('muted') === true) continue;
    if (pref.get('archived') === true) {
      await push(db, send, uid, { notification: { title: 'CHATPLUS', body: 'Pesan baru' }, android: { priority: 'high', notification: { channelId: 'messages', tag: 'arsip' } } });
      continue;
    }
    await push(db, send, uid, {
      notification: { title: name, body: last.text },
      data: { chatId, name },
      android: { priority: 'high', notification: { channelId: 'messages', tag: chatId } },
    });
  }
}

export async function notifyCall(db, send, calleeId, call) {
  if (!call?.offer) return;
  const name = await nameOf(db, call.callerId);
  await push(db, send, calleeId, {
    notification: { title: name, body: call.video ? 'Video call masuk' : 'Telepon masuk' },
    android: { priority: 'high', ttl: 45000, notification: { channelId: 'calls', tag: 'call' } },
  });
}
