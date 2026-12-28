import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, increment, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, test } from 'vitest';

let env;
const as = (uid) => env.authenticatedContext(uid).firestore();
const msg = (extra) => ({ senderId: 'alice', type: 'text', text: 'halo', createdAt: serverTimestamp(), ...extra });
const send = (uid, data) => setDoc(doc(as(uid), 'chats/alice_bob/messages/m1'), data);

beforeAll(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-chatplus', firestore: { rules: readFileSync('firestore.rules', 'utf8') } });
});
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), 'chats/alice_bob'), { memberIds: ['alice', 'bob'] });
    for (const id of ['alice', 'bob']) await setDoc(doc(ctx.firestore(), `chats/alice_bob/members/${id}`), { role: 'member', unreadCount: 0 });
  });
});
afterAll(() => env?.cleanup());

test('anggota bisa membaca dan mengirim', async () => {
  await assertSucceeds(getDoc(doc(as('bob'), 'chats/alice_bob')));
  await assertSucceeds(send('alice', msg()));
});
test('bukan anggota ditolak', async () => {
  await assertFails(getDoc(doc(as('eve'), 'chats/alice_bob')));
  await assertFails(send('eve', msg({ senderId: 'eve' })));
});
test('senderId palsu ditolak', async () => { await assertFails(send('bob', msg())); });
test('teks kosong atau terlalu panjang ditolak', async () => {
  await assertFails(send('alice', msg({ text: '' })));
  await assertFails(send('alice', msg({ text: 'a'.repeat(4001) })));
});
test('waktu buatan klien ditolak', async () => { await assertFails(send('alice', msg({ createdAt: new Date(0) }))); });
test('penghitung lawan hanya boleh naik satu', async () => {
  const bob = doc(as('alice'), 'chats/alice_bob/members/bob');
  await assertSucceeds(updateDoc(bob, { unreadCount: increment(1) }));
  await assertFails(updateDoc(bob, { unreadCount: increment(5) }));
  await assertFails(updateDoc(bob, { unreadCount: 0 }));
});
test('pemilik boleh mengosongkan', async () => {
  await assertSucceeds(updateDoc(doc(as('bob'), 'chats/alice_bob/members/bob'), { unreadCount: 0 }));
});
test('yang diblokir tidak bisa mengirim', async () => {
  await env.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), 'users/bob/blocks/alice'), { x: 1 }));
  await assertFails(send('alice', msg()));
});
