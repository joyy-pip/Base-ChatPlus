import { onDisconnect, onValue, ref, serverTimestamp, set } from 'firebase/database';
import { rtdb } from './firebase.js';

let me = null;
let stopConnected = () => {};
const write = (state) => set(ref(rtdb, `status/${me}`), { state, lastSeen: serverTimestamp() }).catch(() => {});

export function startPresence(uid) {
  stopConnected();
  me = uid;
  stopConnected = onValue(ref(rtdb, '.info/connected'), async (snap) => {
    if (!snap.val()) return;
    await onDisconnect(ref(rtdb, `status/${uid}`)).set({ state: 'offline', lastSeen: serverTimestamp() });
    write('online');
  });
}

export function setActive(active) { if (me) write(active ? 'online' : 'offline'); }

export async function stopPresence() {
  if (!me) return;
  stopConnected();
  await Promise.race([write('offline'), new Promise((done) => setTimeout(done, 2000))]);
  me = null;
}

export const watchPresence = (uid, fn) => onValue(ref(rtdb, `status/${uid}`), (s) => fn(s.val()), () => {});
export const watchTyping = (chatId, uid, fn) => onValue(ref(rtdb, `typing/${chatId}/${uid}`), (s) => fn(s.val() === true), () => {});

export function setTyping(chatId, uid, typing) {
  const node = ref(rtdb, `typing/${chatId}/${uid}`);
  if (typing) onDisconnect(node).remove();
  set(node, typing || null).catch(() => {});
}
