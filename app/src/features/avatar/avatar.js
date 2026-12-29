import { fetchAvatar } from '../../services/api.js';
import { currentUser } from '../auth/authService.js';
import { createPhotoCache } from './photoCache.js';

const cache = createPhotoCache(async (uid) =>
  URL.createObjectURL(await fetchAvatar(await currentUser().getIdToken(), uid)));

export const forgetAvatar = (uid) => cache.forget(uid);

// Huruf awal tetap tampil sampai foto benar-benar berhasil dimuat.
export function fillAvatar(el, uid) {
  const show = (url) => {
    const img = Object.assign(document.createElement('img'), { className: 'face-photo', alt: '' });
    img.onload = () => el.replaceChildren(img);
    img.src = url;
  };
  const url = cache.peek(uid);
  if (url) el.replaceChildren(Object.assign(document.createElement('img'), { className: 'face-photo', alt: '', src: url }));
  else cache.get(uid).then(show).catch(() => {});
}
