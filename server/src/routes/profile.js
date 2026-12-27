import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { createProfile } from '../services/profile.js';
import { parseProfile } from '../validation/profile.js';

export function profileRouter({ db, auth }) {
  const router = Router();
  const limiter = rateLimit({
    windowMs: 60_000,
    limit: 10,
    message: { error: { code: 'rate-limited', message: 'Terlalu banyak percobaan' } },
  });
  router.post('/', limiter, auth, async (req, res) => {
    const { created, profile } = await createProfile(db, req.uid, parseProfile(req.body));
    res.status(created ? 201 : 200).json(profile);
  });
  return router;
}
