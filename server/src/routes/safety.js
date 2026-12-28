import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { FieldValue } from 'firebase-admin/firestore';
import { syncFriends } from '../services/friends.js';

export function safetyRouter({ db, auth, setFriends }) {
  const router = Router();
  const target = (req, res, next) => (/^[A-Za-z0-9]{1,128}$/.test(req.params.uid) && req.params.uid !== req.uid
    ? next() : res.status(400).json({ error: { code: 'invalid-input', message: 'Pengguna tidak valid' } }));
  router.use(rateLimit({ windowMs: 60_000, limit: 20 }));
  router.put('/blocks/:uid', auth, target, async (req, res) => {
    await db.doc(`users/${req.uid}/blocks/${req.params.uid}`).set({ createdAt: FieldValue.serverTimestamp() });
    await syncFriends(db, setFriends, req.uid, req.params.uid);
    res.status(204).end();
  });
  router.delete('/blocks/:uid', auth, target, async (req, res) => {
    await db.doc(`users/${req.uid}/blocks/${req.params.uid}`).delete();
    await syncFriends(db, setFriends, req.uid, req.params.uid);
    res.status(204).end();
  });
  router.post('/reports/:uid', auth, target, async (req, res) => {
    await db.collection('reports').add({
      reporterId: req.uid, targetId: req.params.uid,
      reason: String(req.body?.reason ?? '').slice(0, 500), createdAt: FieldValue.serverTimestamp(),
    });
    res.status(201).end();
  });
  return router;
}
