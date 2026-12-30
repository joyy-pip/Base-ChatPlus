import { Router } from 'express';

export function musicRouter({ auth, music }) {
  const router = Router();
  router.get('/popular', auth, async (req, res) => res.json(await music.popular()));
  router.get('/search', auth, async (req, res) => res.json(await music.search(req.uid, req.query.q)));
  return router;
}
