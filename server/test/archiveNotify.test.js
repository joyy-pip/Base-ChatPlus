import { expect, test } from 'vitest';
import { notifyMessage } from '../src/services/notify.js';

test('chat arsip: notifikasi tanpa nama, isi, dan id chat', async () => {
  const db = {
    doc: (path) => ({ get: async () => ({ get: (k) => (path.includes('chatPrefs') ? { archived: true }[k] : 'Alice') }) }),
    collection: () => ({ where: () => ({ get: async () => ({ empty: false, docs: [{ id: 'token-bob' }] }) }) }),
  };
  const sent = [];
  const send = async (m) => { sent.push(m); return { responses: m.tokens.map(() => ({})) }; };
  await notifyMessage(db, send, 'alice_bob', { memberIds: ['alice', 'bob'], lastMessage: { senderId: 'alice', text: 'rahasia' } });
  expect(sent[0].notification).toEqual({ title: 'CHATPLUS', body: 'Pesan baru' });
  expect(sent[0].data).toBeFalsy();
  expect(JSON.stringify(sent)).not.toContain('rahasia');
});
