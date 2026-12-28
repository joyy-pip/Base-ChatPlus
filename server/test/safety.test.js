import { getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import request from 'supertest';
import { expect, test } from 'vitest';
import { createApp } from '../src/app.js';

if (!getApps().length) initializeApp({ projectId: 'demo-chatplus' });
const db = getFirestore();

test('blokir memutus pertemanan, buka blokir memulihkan', async () => {
  await db.doc('chats/alice_bob').set({ memberIds: ['alice', 'bob'] });
  const seen = [];
  const app = createApp({ db, verifyToken: async (t) => ({ uid: t }), setFriends: async (a, b, on) => seen.push(on) });
  await request(app).put('/v1/blocks/bob').set('Authorization', 'Bearer alice').expect(204);
  await request(app).delete('/v1/blocks/bob').set('Authorization', 'Bearer alice').expect(204);
  expect(seen).toEqual([false, true]);
});
