import { PushNotifications } from '@capacitor/push-notifications';
import { device } from './api.js';
import { auth } from './firebase.js';

let pending = null;
let onOpen = () => {};
let listening = false;

export function takePending() {
  const chat = pending;
  pending = null;
  return chat;
}

export async function startPush(open) {
  onOpen = open;
  if (!listening) {
    listening = true;
    await PushNotifications.addListener('registration', async ({ value }) => {
      localStorage.setItem('pushToken', value);
      if (auth.currentUser) await device('POST', await auth.currentUser.getIdToken(), value).catch(() => {});
    });
    await PushNotifications.addListener('pushNotificationActionPerformed', ({ notification }) => {
      const { chatId, name } = notification.data ?? {};
      if (!chatId) return;
      pending = { id: chatId, name };
      onOpen();
    });
  }
  const { receive } = await PushNotifications.requestPermissions();
  if (receive !== 'granted') return;
  for (const [id, name] of [['messages', 'Pesan'], ['calls', 'Panggilan']]) {
    await PushNotifications.createChannel({ id, name, importance: 5, vibration: true });
  }
  await PushNotifications.register();
}

export async function stopPush() {
  const token = localStorage.getItem('pushToken');
  if (!token || !auth.currentUser) return;
  const remove = device('DELETE', await auth.currentUser.getIdToken(), token).catch(() => {});
  await Promise.race([remove, new Promise((done) => setTimeout(done, 3000))]);
}
