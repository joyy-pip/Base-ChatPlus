import { doc, updateDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { db, storage } from '../../services/firebase.js';
import { validatePhoto } from './validatePhoto.js';

storage.maxUploadRetryTime = 20000;

export function checkPhoto(file) {
  const { ok, reason } = validatePhoto(file);
  if (!ok) throw new Error(reason === 'type' ? 'Foto harus JPEG, PNG, atau WebP' : 'Foto maksimal 10 MB');
}

export async function uploadPhoto(uid, file, onProgress) {
  checkPhoto(file);
  const path = `avatars/${uid}`;
  const task = uploadBytesResumable(ref(storage, path), file, { contentType: file.type });
  task.on('state_changed', (s) => onProgress(Math.round((s.bytesTransferred / s.totalBytes) * 100)), () => {});
  try {
    await task;
  } catch {
    throw new Error('Foto gagal diunggah');
  }
  await updateDoc(doc(db, 'users', uid), { photoPath: path });
  return path;
}

export const photoUrl = (path) => getDownloadURL(ref(storage, path));
export const saveProfile = (uid, data) => updateDoc(doc(db, 'users', uid), data);
