import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, test } from 'vitest';

let env;
const msg = (uid) => doc(env.authenticatedContext(uid).firestore(), 'chats/alice_bob/messages/m1');
beforeAll(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-chatplus', firestore: { rules: readFileSync('firestore.rules', 'utf8') } });
});
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), 'chats/alice_bob'), { memberIds: ['alice', 'bob'] });
    await setDoc(doc(ctx.firestore(), 'chats/alice_bob/messages/m1'), { senderId: 'alice', type: 'text', text: 'halo' });
  });
});
afterAll(() => env?.cleanup());

const erase = () => ({ text: '', deletedAt: serverTimestamp() });
test('pengirim bisa menghapus', async () => { await assertSucceeds(updateDoc(msg('alice'), erase())); });
test('orang lain tidak bisa menghapus', async () => { await assertFails(updateDoc(msg('bob'), erase())); });
test('isi pesan tidak bisa diubah', async () => { await assertFails(updateDoc(msg('alice'), { text: 'lain' })); });
test('reaksi hanya untuk diri sendiri', async () => {
  await assertSucceeds(updateDoc(msg('bob'), { 'reactions.bob': '👍' }));
  await assertFails(updateDoc(msg('bob'), { 'reactions.alice': '👍' }));
});
