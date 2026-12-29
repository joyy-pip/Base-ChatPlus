import { dialogs } from '../../dialog/index.js';
import { fetchMedia, uploadMedia } from '../../services/api.js';
import { currentUser } from '../auth/authService.js';

const cache = new Map();
const token = () => currentUser().getIdToken();

export function photoElement(chatId, mediaId) {
  const img = Object.assign(document.createElement('img'), { className: 'photo', alt: 'Foto' });
  if (!cache.has(mediaId)) {
    cache.set(mediaId, token().then((t) => fetchMedia(t, chatId, mediaId)).then((blob) => URL.createObjectURL(blob)));
  }
  cache.get(mediaId).then((url) => { img.src = url; }).catch(() => { cache.delete(mediaId); img.alt = 'Foto gagal dimuat'; });
  return img;
}

export function pickDocument(onFile) {
  const field = Object.assign(document.createElement('input'), { type: 'file' });
  field.addEventListener('change', () => {
    const file = field.files[0];
    if (!file) return;
    if (!file.size || file.size > 25 * 1024 * 1024) return dialogs.alert('Berkas harus 1 byte sampai 25 MB');
    onFile(file);
  });
  field.click();
}

export function pickPhoto(camera, onFile) {
  const field = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/jpeg,image/png,image/webp' });
  if (camera) field.capture = 'environment';
  field.addEventListener('change', () => {
    const file = field.files[0];
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) return dialogs.alert('Foto maksimal 25 MB');
    onFile(file);
  });
  field.click();
}

export async function uploadPhotoMessage(chatId, file, onProgress, once) {
  return uploadMedia(await token(), chatId, file, onProgress, once);
}
