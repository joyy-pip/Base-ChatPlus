import { dialogs } from '../../dialog/index.js';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { button } from '../../design/components/button.js';
import { fetchMedia } from '../../services/api.js';
import { db } from '../../services/firebase.js';
import { secureScreen } from '../../services/secure.js';
import { currentUser } from '../auth/authService.js';
import { showOnce } from './actions.js';

export function onceElement(host, chatId, message, mine) {
  const label = (text) => Object.assign(document.createElement('span'), { textContent: text });
  if (mine) return label(`1️⃣ Foto sekali lihat${message.openedAt ? ' · sudah dibuka' : ''}`);
  if (message.openedAt) return label('1️⃣ Sudah dibuka');
  const open = button('1️⃣ Lihat sekali', async () => {
    open.disabled = true;
    let url;
    try {
      await secureScreen(true);
      const blob = await fetchMedia(await currentUser().getIdToken(), chatId, message.media.id);
      url = URL.createObjectURL(blob);
      if (!host.isConnected) throw new Error('ditutup');
      showOnce(host, url, () => { URL.revokeObjectURL(url); secureScreen(false); });
      await updateDoc(doc(db, 'chats', chatId, 'messages', message.id), { openedAt: serverTimestamp() });
    } catch {
      if (!url) { secureScreen(false).catch(() => {}); open.disabled = false; dialogs.alert('Foto tidak bisa dibuka'); }
    }
  });
  return open;
}
