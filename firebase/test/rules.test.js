import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes } from 'firebase/storage';
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';

let env;
const profile = (username) => ({ username, displayName: username, about: '' });
const alice = () => env.authenticatedContext('alice');
const image = { contentType: 'image/png' };
const bytes = new Uint8Array([1, 2, 3]);

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-chatplus',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
    storage: { rules: readFileSync('storage.rules', 'utf8') },
  });
});
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), 'users/alice'), profile('alice'));
    await setDoc(doc(ctx.firestore(), 'users/bob'), profile('bob'));
  });
});
afterAll(() => env?.cleanup());

test('tamu tidak bisa membaca profil', async () => {
  await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'users/alice')));
});
test('pengguna login bisa membaca profil', async () => {
  const snap = await assertSucceeds(getDoc(doc(alice().firestore(), 'users/bob')));
  expect(snap.data().username).toBe('bob');
});
test('pemilik bisa mengubah nama', async () => {
  await assertSucceeds(updateDoc(doc(alice().firestore(), 'users/alice'), { displayName: 'Alice' }));
});
test('klien tidak bisa membuat profil', async () => {
  await assertFails(setDoc(doc(env.authenticatedContext('carol').firestore(), 'users/carol'), profile('carol')));
});
test('klien tidak bisa menulis username', async () => {
  await assertFails(setDoc(doc(alice().firestore(), 'usernames/x'), { uid: 'alice' }));
});
test('tidak bisa ubah profil orang lain', async () => {
  await assertFails(updateDoc(doc(alice().firestore(), 'users/bob'), { about: 'x' }));
});
test('tidak bisa ubah username sendiri', async () => {
  await assertFails(updateDoc(doc(alice().firestore(), 'users/alice'), { username: 'lain' }));
});
test('photoPath orang lain ditolak', async () => {
  await assertFails(updateDoc(doc(alice().firestore(), 'users/alice'), { photoPath: 'avatars/bob' }));
});
test('bisa unggah foto sendiri', async () => {
  await assertSucceeds(uploadBytes(ref(alice().storage(), 'avatars/alice'), bytes, image));
});
test('tidak bisa unggah foto orang lain', async () => {
  await assertFails(uploadBytes(ref(alice().storage(), 'avatars/bob'), bytes, image));
});
test('unggah bukan gambar ditolak', async () => {
  await assertFails(uploadBytes(ref(alice().storage(), 'avatars/alice'), bytes, { contentType: 'application/pdf' }));
});
