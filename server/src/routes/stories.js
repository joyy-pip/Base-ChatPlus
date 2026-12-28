import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import express, { Router } from 'express';
import { uploadQuota } from '../middleware/quota.js';
import { rateLimit } from 'express-rate-limit';
import { FieldValue } from 'firebase-admin/firestore';
import { partnersOf } from '../services/stories.js';
import { imageType } from '../validation/image.js';

const quota = uploadQuota();
const fail = (res, status, message) => res.status(status).json({ error: { code: 'story', message } });
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm', 'video/3gpp', 'video/quicktime'];
const isVideo = (buf) => buf.toString('ascii', 4, 8) === 'ftyp' || buf.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]));

export function storiesRouter({ db, auth, uploadDir }) {
  const router = Router();
  const folder = resolve(uploadDir, 'stories');
  const raw = express.raw({ type: TYPES, limit: '50mb' });

  router.post('/', auth, rateLimit({ windowMs: 60_000, limit: 10 }), quota, raw, async (req, res) => {
    const type = req.headers['content-type']?.split(';')[0];
    const data = req.body;
    const image = type?.startsWith('image/');
    if (!Buffer.isBuffer(data) || !(image ? imageType(data) : isVideo(data))) return fail(res, 400, 'Harus foto atau video');
    const id = randomUUID();
    await mkdir(folder, { recursive: true });
    await writeFile(join(folder, id), data);
    await db.doc(`stories/${id}`).set({
      uid: req.uid, type: image ? 'image' : 'video', mime: type,
      caption: String(req.query.caption ?? '').slice(0, 200), viewers: [], expiresAt: Date.now() + 86_400_000,
    });
    res.status(201).json({ id });
  });

  router.get('/', auth, async (req, res) => {
    const ids = [...(await partnersOf(db, req.uid))];
    const docs = [];
    for (let i = 0; i < ids.length; i += 30) {
      docs.push(...(await db.collection('stories').where('uid', 'in', ids.slice(i, i + 30)).get()).docs);
    }
    const live = docs.filter((d) => d.get('expiresAt') > Date.now()).sort((a, b) => a.get('expiresAt') - b.get('expiresAt'));
    const groups = new Map();
    for (const d of live) {
      const { uid, type, caption, viewers } = d.data();
      if (!groups.has(uid)) {
        const name = (await db.doc(`users/${uid}`).get()).get('displayName') ?? 'Pengguna';
        groups.set(uid, { uid, name, mine: uid === req.uid, stories: [] });
      }
      groups.get(uid).stories.push({ id: d.id, type, caption, viewed: viewers.includes(req.uid), views: uid === req.uid ? viewers.length : null });
    }
    res.json({ groups: [...groups.values()] });
  });

  const visible = async (req, res, next) => {
    const id = /^[0-9a-f-]{36}$/.test(req.params.id) ? req.params.id : null;
    const story = id ? await db.doc(`stories/${id}`).get() : null;
    if (!story?.exists || story.get('expiresAt') <= Date.now() || !(await partnersOf(db, req.uid)).has(story.get('uid'))) {
      return fail(res, 404, 'Story tidak ada');
    }
    req.story = story;
    next();
  };
  router.get('/:id/media', auth, visible, (req, res) => {
    res.sendFile(join(folder, req.story.id), { headers: { 'Content-Type': req.story.get('mime'), 'X-Content-Type-Options': 'nosniff' } });
  });
  router.post('/:id/view', auth, visible, async (req, res) => {
    if (req.story.get('uid') !== req.uid) await req.story.ref.update({ viewers: FieldValue.arrayUnion(req.uid) });
    res.status(204).end();
  });
  router.delete('/:id', auth, visible, async (req, res) => {
    if (req.story.get('uid') !== req.uid) return fail(res, 403, 'Bukan story Anda');
    await unlink(join(folder, req.story.id)).catch(() => {});
    await req.story.ref.delete();
    res.status(204).end();
  });
  return router;
}
