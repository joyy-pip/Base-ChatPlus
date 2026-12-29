import {
  createUserWithEmailAndPassword, EmailAuthProvider, onAuthStateChanged, reauthenticateWithCredential, sendPasswordResetEmail,
  signInWithEmailAndPassword, signOut,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { stopPush } from '../../services/push.js';
import { stopPresence } from '../../services/presence.js';
import { auth, db } from '../../services/firebase.js';

export const watchUser = (fn) => onAuthStateChanged(auth, fn);
export const currentUser = () => auth.currentUser;
export const login = (email, password) => signInWithEmailAndPassword(auth, email, password);
export const confirmPassword = (password) => reauthenticateWithCredential(auth.currentUser, EmailAuthProvider.credential(auth.currentUser.email, password));
export const resetPassword = (email) => sendPasswordResetEmail(auth, email);
export const logout = async () => { await stopPush(); await stopPresence(); await signOut(auth); };
export async function register(email, password) {
  if (password.length < 8) throw new Error('Kata sandi minimal 8 karakter');
  return createUserWithEmailAndPassword(auth, email, password);
}
export async function loadProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? snap.data() : null;
}
