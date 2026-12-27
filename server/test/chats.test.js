import { getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import request from 'supertest';
import { beforeEach, expect, test } from 'vitest';
import { createApp } from '../src/app.js';

if (!getApps().length) initializeApp({ projectId: 'demo-chatplus' });
const db = getFirestore();
const verifyToken = async (token) => {
  if (!['alice', 'bob'].includes(token)) throw new Error('bad token');
  return { uid: token };
};
let app;
const post = (username, token) => {
  const req = request(app).post('/v1/chats/private');
  if (token) req.set('Authorization', `Bearer ${token}`);
  return req.send({ username });
};

beforeEach(async () => {
  await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/demo-chatplus/databases/(default)/documents`, { method: 'DELETE' });
  for (const id of ['alice', 'bob']) {
    await db.doc(`users/${id}`).set({ username: id });
    await db.doc(`usernames/${id}`).set({ uid: id });
  }
  app = createApp({ db, verifyToken });
});

test('tanpa token 401', async () => { await post('bob').expect(401); });
test('username tak ada 404', async () => { await post('siapa', 'alice').expect(404); });
test('diri sendiri 400', async () => { await post('alice', 'alice').expect(400); });
test('buat lalu pakai ulang', async () => {
  await post('Bob', 'alice').expect(201, { chatId: 'alice_bob' });
  await post('alice', 'bob').expect(200, { chatId: 'alice_bob' });
});
test('dua orang bersamaan, satu chat', async () => {
  const results = await Promise.all([post('bob', 'alice'), post('alice', 'bob')]);
  expect(results.map((r) => r.status).sort()).toEqual([200, 201]);
  expect((await db.collection('chats').get()).size).toBe(1);
});
