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
const mp4 = Buffer.from('0000ftypisom');
let app;
const as = (req, who) => req.set('Authorization', `Bearer ${who}`);

beforeEach(async () => {
  await db.doc('chats/alice_bob').set({ memberIds: ['alice', 'bob'] });
  app = createApp({ db, verifyToken: async (t) => ({ uid: t }), uploadDir: mkdtempSync(join(tmpdir(), 'cp-')) });
});

test('story video hanya terlihat teman chat', async () => {
  const { body } = await as(request(app).post('/v1/stories'), 'alice').set('Content-Type', 'video/mp4').send(mp4).expect(201);
  await as(request(app).get(`/v1/stories/${body.id}/media`), 'bob').expect(200);
  await as(request(app).get(`/v1/stories/${body.id}/media`), 'eve').expect(404);
  await as(request(app).delete(`/v1/stories/${body.id}`), 'bob').expect(403);
  await as(request(app).delete(`/v1/stories/${body.id}`), 'alice').expect(204);
});
