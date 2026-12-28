import { randomUUID } from 'node:crypto';
import { mkdir, readdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import express, { Router } from 'express';
import { uploadQuota } from '../middleware/quota.js';
import { rateLimit } from 'express-rate-limit';
import { imageType } from '../validation/image.js';

const isWebm = (buf) => buf.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]));
const quota = uploadQuota();
const fail = (res, status, message) => res.status(status).json({ error: { code: 'media', message } });

export function mediaRouter({ db, auth, uploadDir }) {
  const router = Router({ mergeParams: true });
  const member = async (req, res, next) => {
    const { chatId } = req.params;
    const chat = /^[A-Za-z0-9]+_[A-Za-z0-9]+$/.test(chatId) ? await db.doc(`chats/${chatId}`).get() : null;
    if (!chat?.get('memberIds')?.includes(req.uid)) return fail(res, 403, 'Bukan anggota chat');
    req.folder = join(uploadDir, 'media', chatId);
    next();
  };
  const raw = express.raw({ type: ['image/jpeg', 'image/png', 'image/webp', 'application/octet-stream', 'audio/webm', 'video/webm'], limit: '25mb' });

  router.post('/', rateLimit({ windowMs: 60_000, limit: 20 }), auth, member, quota, raw, async (req, res) => {
    const isImage = req.is(['image/jpeg', 'image/png', 'image/webp']);
    if (!Buffer.isBuffer(req.body) || !req.body.length || (isImage && !imageType(req.body))) {
      return fail(res, 400, 'Berkas tidak valid');
    }
    if (req.is(['audio/webm', 'video/webm']) && !isWebm(req.body)) return fail(res, 400, 'Berkas tidak valid');
    const mediaId = randomUUID();
    await mkdir(req.folder, { recursive: true });
    const once = req.query.once === '1' && imageType(req.body);
    await writeFile(join(req.folder, once ? `${mediaId}.once.${req.uid}` : mediaId), req.body);
    res.status(201).json({ mediaId });
  });

  router.get('/:mediaId', auth, member, async (req, res) => {
    const { mediaId } = req.params;
    const valid = /^[0-9a-f-]{36}$/.test(mediaId);
    let data = valid ? await readFile(join(req.folder, mediaId)).catch(() => null) : null;
    if (!data && valid) {
      const names = await readdir(req.folder).catch(() => []);
      const name = names.find((n) => n.startsWith(`${mediaId}.once.`) && !n.endsWith('.claimed'));
      if (name?.endsWith(`.${req.uid}`)) return fail(res, 403, 'Hanya penerima yang bisa membuka');
      if (name) {
        const claimed = join(req.folder, `${name}.claimed`);
        if (await rename(join(req.folder, name), claimed).then(() => true, () => false)) {
          data = await readFile(claimed);
          await unlink(claimed);
          res.set('Cache-Control', 'no-store');
        }
      }
    }
    if (!data) return fail(res, 404, 'Berkas tidak ada');
    res.set('X-Content-Type-Options', 'nosniff').type(imageType(data) ?? (isWebm(data) ? 'audio/webm' : 'application/octet-stream')).send(data);
  });
  router.delete('/:mediaId', auth, member, async (req, res) => {
    const { chatId, mediaId } = req.params;
    if (!/^[0-9a-f-]{36}$/.test(mediaId)) return fail(res, 404, 'Berkas tidak ada');
    const found = await db.collection(`chats/${chatId}/messages`).where('media.id', '==', mediaId).limit(1).get();
    if (found.docs[0]?.get('senderId') !== req.uid) return fail(res, 403, 'Bukan pengirim');
    const names = await readdir(req.folder).catch(() => []);
    await Promise.all(names.filter((n) => n.startsWith(mediaId)).map((n) => unlink(join(req.folder, n))));
    res.status(204).end();
  });
  return router;
}
