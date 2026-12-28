import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { FieldValue } from 'firebase-admin/firestore';

export function devicesRouter({ db, auth }) {
  const router = Router();
  router.use(rateLimit({ windowMs: 60_000, limit: 20 }), auth, (req, res, next) => {
    if (!/^[A-Za-z0-9_:-]{10,300}$/.test(req.body?.token ?? '')) {
      return res.status(400).json({ error: { code: 'invalid-input', message: 'Token tidak valid' } });
    }
    req.device = db.doc(`devices/${req.body.token}`);
    next();
  });
  router.post('/', async (req, res) => {
    await req.device.set({ uid: req.uid, platform: 'android', updatedAt: FieldValue.serverTimestamp() });
    res.status(204).end();
  });
  router.delete('/', async (req, res) => {
    if ((await req.device.get()).get('uid') === req.uid) await req.device.delete();
    res.status(204).end();
  });
  return router;
}
