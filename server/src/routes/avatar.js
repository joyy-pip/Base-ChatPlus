import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import express, { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { imageType } from '../validation/image.js';

const fail = (res, status, code, message) => res.status(status).json({ error: { code, message } });

export function avatarRouter({ db, auth, uploadDir }) {
  const router = Router();
  const folder = join(uploadDir, 'avatars');
  const limiter = rateLimit({ windowMs: 60_000, limit: 10 });
  const raw = express.raw({ type: ['image/jpeg', 'image/png', 'image/webp'], limit: '10mb' });

  router.put('/', limiter, auth, raw, async (req, res) => {
    if (!Buffer.isBuffer(req.body) || !imageType(req.body)) {
      return fail(res, 400, 'invalid-image', 'Foto harus JPEG, PNG, atau WebP');
    }
    const user = db.doc(`users/${req.uid}`);
    if (!(await user.get()).exists) return fail(res, 404, 'no-profile', 'Profil belum dibuat');
    await mkdir(folder, { recursive: true });
    await writeFile(join(folder, req.uid), req.body);
    const photoPath = `avatars/${req.uid}`;
    await user.update({ photoPath });
    res.json({ photoPath });
  });

  router.get('/:uid', auth, async (req, res) => {
    const { uid } = req.params;
    const data = /^[A-Za-z0-9]{1,128}$/.test(uid) ? await readFile(join(folder, uid)).catch(() => null) : null;
    if (!data) return fail(res, 404, 'not-found', 'Foto tidak ada');
    res.set('X-Content-Type-Options', 'nosniff').type(imageType(data)).send(data);
  });
  return router;
}
