import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { fetchMedia } from '../../services/api.js';
import { currentUser } from '../auth/authService.js';

export const safeName = (name) => name.replace(/[\\/:*?"<>|]/g, '_').replace(/^\.+/, '_').slice(-100) || 'berkas';
export const fileSize = (bytes) => (bytes < 1048576 ? `${Math.ceil(bytes / 1024)} KB` : `${(bytes / 1048576).toFixed(1)} MB`);

const toBase64 = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result.split(',')[1]);
  reader.onerror = reject;
  reader.readAsDataURL(blob);
});

export async function openFile(chatId, media) {
  const blob = await fetchMedia(await currentUser().getIdToken(), chatId, media.id);
  const { uri } = await Filesystem.writeFile({
    path: `${media.id}/${safeName(media.name)}`,
    data: await toBase64(blob),
    directory: Directory.Cache,
    recursive: true,
  });
  await Share.share({ files: [uri] }).catch(() => {});
}
