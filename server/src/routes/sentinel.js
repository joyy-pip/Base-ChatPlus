import { Router } from 'express';

export function sentinelRouter({ auth, scan }) {
  const router = Router();
  router.post('/url', auth, async (req, res) => res.json(await scan(req.uid, req.body?.url ?? '')));
  return router;
}
