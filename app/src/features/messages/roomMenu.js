import { dialogs } from '../../dialog/index.js';
import { doc, getDoc } from 'firebase/firestore';
import { button } from '../../design/components/button.js';
import { safety } from '../../services/api.js';
import { db } from '../../services/firebase.js';
import { currentUser } from '../auth/authService.js';
import { closeSheet, showMenu } from './actions.js';

export async function roomMenu(host, partner) {
  const me = currentUser();
  const blocked = (await getDoc(doc(db, 'users', me.uid, 'blocks', partner)).catch(() => null))?.exists() ?? false;
  if (!host.isConnected) return;
  const run = async (path, method, done, body) => {
    closeSheet();
    try {
      await safety(await me.getIdToken(), path, method, body);
      dialogs.alert(done);
    } catch { dialogs.alert('Aksi gagal. Pastikan server menyala.'); }
  };
  showMenu(host,
    button(blocked ? 'Buka blokir' : 'Blokir pengguna', () => run(`blocks/${partner}`, blocked ? 'DELETE' : 'PUT', blocked ? 'Blokir dibuka' : 'Pengguna diblokir')),
    button('Laporkan', async () => {
      const reason = await dialogs.prompt('Alasan laporan');
      if (reason?.trim()) run(`reports/${partner}`, 'POST', 'Laporan terkirim', { reason });
    }));
}
