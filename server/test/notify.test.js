import { getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { expect, test } from 'vitest';
import { notifyMessage } from '../src/services/notify.js';

if (!getApps().length) initializeApp({ projectId: 'demo-chatplus' });
const db = getFirestore();

test('hanya penerima yang diberi tahu', async () => {
  await db.doc('users/alice').set({ displayName: 'Alice' });
  await db.doc('devices/token-bob-123').set({ uid: 'bob' });
  await db.doc('devices/token-alice-123').set({ uid: 'alice' });
  const sent = [];
  const send = async (m) => { sent.push(m); return { responses: m.tokens.map(() => ({})) }; };
  await notifyMessage(db, send, 'alice_bob', { memberIds: ['alice', 'bob'], lastMessage: { senderId: 'alice', text: 'halo' } });
  expect(sent.map((m) => m.tokens)).toEqual([['token-bob-123']]);
  expect(sent[0].notification).toEqual({ title: 'Alice', body: 'halo' });
});

test('chat yang dibisukan tidak diberi notifikasi', async () => {
await db.doc('devices/token-dodi-123').set({ uid: 'dodi' });
await db.doc('users/dodi/chatPrefs/cici_dodi').set({ muted: true });
const sent = [];
const send = async (m) => { sent.push(m); return { responses: m.tokens.map(() => ({})) }; };
await notifyMessage(db, send, 'cici_dodi', { memberIds: ['cici', 'dodi'], lastMessage: { senderId: 'cici', text: 'halo' } });
expect(sent).toEqual([]);
});
