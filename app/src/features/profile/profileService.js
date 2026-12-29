import { doc, updateDoc } from 'firebase/firestore';
import { fetchAvatar, uploadAvatar } from '../../services/api.js';
import { auth, db } from '../../services/firebase.js';
import { forgetAvatar } from '../avatar/avatar.js';
import { validatePhoto } from './validatePhoto.js';

export function checkPhoto(file) {
  const { ok, reason } = validatePhoto(file);
  if (!ok) throw new Error(reason === 'type' ? 'Foto harus JPEG, PNG, atau WebP' : 'Foto maksimal 10 MB');
}

export async function uploadPhoto(uid, file, onProgress) {
  checkPhoto(file);
  const { photoPath } = await uploadAvatar(await auth.currentUser.getIdToken(), file, onProgress);
  forgetAvatar(uid);
  return photoPath;
}

export async function photoUrl(path) {
  const blob = await fetchAvatar(await auth.currentUser.getIdToken(), path.split('/')[1]);
  return URL.createObjectURL(blob);
}

export const saveProfile = (uid, data) => updateDoc(doc(db, 'users', uid), data);
