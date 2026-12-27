import { FieldValue } from 'firebase-admin/firestore';

const conflict = (code, message) => Object.assign(new Error(message), { status: 409, code });

export function createProfile(db, uid, { username, displayName }) {
  const userRef = db.doc(`users/${uid}`);
  const nameRef = db.doc(`usernames/${username}`);
  return db.runTransaction(async (tx) => {
    const [user, name] = await tx.getAll(userRef, nameRef);
    if (user.exists) {
      if (user.get('username') !== username) throw conflict('profile-exists', 'Profil sudah dibuat');
      return { created: false, profile: { uid, username, displayName: user.get('displayName') } };
    }
    if (name.exists && name.get('uid') !== uid) throw conflict('username-taken', 'Username sudah dipakai');
    tx.set(nameRef, { uid });
    tx.set(userRef, { username, displayName, about: '', createdAt: FieldValue.serverTimestamp() });
    return { created: true, profile: { uid, username, displayName } };
  });
}
