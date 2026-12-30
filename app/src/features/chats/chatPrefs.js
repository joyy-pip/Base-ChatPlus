import { collection, doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../../services/firebase.js';

export const watchPrefs = (uid, onData) => onSnapshot(collection(db, 'users', uid, 'chatPrefs'),
(snap) => onData(Object.fromEntries(snap.docs.map((d) => [d.id, d.data()]))),
(error) => console.error('Pengaturan chat gagal dimuat:', error.message));

export const isArchived = async (uid, chatId) => (await getDoc(doc(db, 'users', uid, 'chatPrefs', chatId))).data()?.archived === true;

export const setPref = (uid, chatId, patch) => setDoc(doc(db, 'users', uid, 'chatPrefs', chatId), patch, { merge: true });
