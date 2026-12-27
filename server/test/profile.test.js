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
const body = { username: 'alice', displayName: 'Alice' };
let app;
const post = (data, token) => {
  const req = request(app).post('/v1/profile');
  if (token) req.set('Authorization', `Bearer ${token}`);
  return req.send(data);
};

beforeEach(async () => {
  await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/demo-chatplus/databases/(default)/documents`, { method: 'DELETE' });
  app = createApp({ db, verifyToken });
});

test('health', async () => {
  await request(app).get('/health').expect(200, { ok: true });
});
test('tanpa token 401', async () => {
  await post(body).expect(401);
});
test('token salah 401', async () => {
  await post(body, 'mallory').expect(401);
});
test('username tidak valid 400', async () => {
  await post({ username: 'a b', displayName: 'A' }, 'alice').expect(400);
});
test('nama kosong 400', async () => {
  await post({ username: 'alice', displayName: '   ' }, 'alice').expect(400);
});
test('kirim ulang tidak menggandakan', async () => {
  await post(body, 'alice').expect(201);
  await post(body, 'alice').expect(200);
});
test('ketuk dua kali bersamaan', async () => {
  const results = await Promise.all([post(body, 'alice'), post(body, 'alice')]);
  expect(results.map((r) => r.status).sort()).toEqual([200, 201]);
});
test('username sama beda huruf 409', async () => {
  await post({ username: 'Budi', displayName: 'B' }, 'alice').expect(201);
  const r = await post({ username: 'budi', displayName: 'C' }, 'bob').expect(409);
  expect(r.body.error.code).toBe('username-taken');
});
test('profil kedua ditolak 409', async () => {
  await post(body, 'alice').expect(201);
  const r = await post({ ...body, username: 'baru' }, 'alice').expect(409);
  expect(r.body.error.code).toBe('profile-exists');
});
test('dibatasi 10 permintaan per menit', async () => {
  for (let i = 0; i < 10; i++) await post({}, 'alice').expect(400);
  await post({}, 'alice').expect(429);
});
