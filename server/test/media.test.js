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
const verifyToken = async (token) => ({ uid: token });
const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const url = '/v1/chats/alice_bob/media';
let app;
const post = (who) => request(app).post(url).set('Authorization', `Bearer ${who}`).set('Content-Type', 'image/png').send(png);

beforeEach(async () => {
  await db.doc('chats/alice_bob').set({ memberIds: ['alice', 'bob'] });
  app = createApp({ db, verifyToken, uploadDir: mkdtempSync(join(tmpdir(), 'cp-')) });
});

test('hanya anggota yang bisa unggah dan unduh', async () => {
  await post('eve').expect(403);
  const { body } = await post('alice').expect(201);
  await request(app).get(`${url}/${body.mediaId}`).set('Authorization', 'Bearer bob').expect(200);
  const r = await request(app).get(`${url}/${body.mediaId}`).set('Authorization', 'Bearer eve');
  expect(r.status).toBe(403);
});

test('dokumen disajikan sebagai berkas biasa', async () => {
  const { body } = await request(app).post(url).set('Authorization', 'Bearer alice')
    .set('Content-Type', 'application/octet-stream').send(Buffer.from('<script>x</script>')).expect(201);
  const r = await request(app).get(`${url}/${body.mediaId}`).set('Authorization', 'Bearer bob').expect(200);
  expect(r.headers['content-type']).toBe('application/octet-stream');
  expect(r.headers['x-content-type-options']).toBe('nosniff');
});

test('voice note diterima dan bukan audio ditolak', async () => {
  const send = (data) => request(app).post(url).set('Authorization', 'Bearer alice').set('Content-Type', 'audio/webm').send(data);
  await send(Buffer.from('bukan audio')).expect(400);
  const { body } = await send(Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 1])).expect(201);
  const r = await request(app).get(`${url}/${body.mediaId}`).set('Authorization', 'Bearer bob').expect(200);
  expect(r.headers['content-type']).toBe('audio/webm');
});

test('sekali lihat: hanya penerima, hanya sekali', async () => {
  const { body } = await request(app).post(`${url}?once=1`).set('Authorization', 'Bearer alice')
    .set('Content-Type', 'image/png').send(png).expect(201);
  const get = (who) => request(app).get(`${url}/${body.mediaId}`).set('Authorization', `Bearer ${who}`);
  await get('alice').expect(403);
  await get('bob').expect(200);
  await get('bob').expect(404);
});
test('hanya pengirim yang bisa menghapus berkas', async () => {
  const { body } = await post('alice').expect(201);
  await db.doc('chats/alice_bob/messages/m1').set({ senderId: 'alice', media: { id: body.mediaId } });
  const del = (who) => request(app).delete(`${url}/${body.mediaId}`).set('Authorization', `Bearer ${who}`);
  await del('bob').expect(403);
  await del('alice').expect(204);
  await request(app).get(`${url}/${body.mediaId}`).set('Authorization', 'Bearer bob').expect(404);
});

test('foto live: video webm diterima, isi lain ditolak', async () => {
  const send = (data) => request(app).post(url).set('Authorization', 'Bearer alice').set('Content-Type', 'video/webm').send(data);
  await send(Buffer.from('bukan video')).expect(400);
  await send(Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 1])).expect(201);
});
