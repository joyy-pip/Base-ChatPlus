import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import request from 'supertest';
import { beforeEach, expect, test } from 'vitest';
import { createApp } from '../src/app.js';

if (!getApps().length) initializeApp({ projectId: 'demo-chatplus' });
const db = getFirestore();
const verifyToken = async (token) => {
  if (token !== 'alice') throw new Error('bad token');
  return { uid: token };
};
const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
let app;
const put = (data, type = 'image/png', token = 'alice') => request(app).put('/v1/avatar')
  .set('Authorization', `Bearer ${token}`).set('Content-Type', type).send(data);

beforeEach(async () => {
  await db.doc('users/alice').set({ username: 'alice', displayName: 'Alice' });
  app = createApp({ db, verifyToken, uploadDir: mkdtempSync(join(tmpdir(), 'cp-')) });
});

test('unggah lalu unduh', async () => {
  await put(png).expect(200, { photoPath: 'avatars/alice' });
  const r = await request(app).get('/v1/avatar/alice').set('Authorization', 'Bearer alice').expect(200);
  expect(r.headers['content-type']).toBe('image/png');
  expect((await db.doc('users/alice').get()).get('photoPath')).toBe('avatars/alice');
});
test('tanpa login ditolak', async () => {
  await put(png, 'image/png', 'mallory').expect(401);
  await request(app).get('/v1/avatar/alice').expect(401);
});
test('isi bukan gambar ditolak', async () => {
  await put(Buffer.from('%PDF-1.7'), 'image/png').expect(400);
});
test('lebih dari 10 MB ditolak', async () => {
  await put(Buffer.alloc(10 * 1024 * 1024 + 1)).expect(413);
});
test('nama berkas berbahaya ditolak', async () => {
  await request(app).get('/v1/avatar/..%2Fpackage.json').set('Authorization', 'Bearer alice').expect(404);
});
