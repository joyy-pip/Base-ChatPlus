import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { syncFriends } from '../services/friends.js';
import { openPrivateChat } from '../services/chats.js';

export function chatsRouter({ db, auth, setFriends = async () => {} }) {
  const router = Router();
  const limiter = rateLimit({ windowMs: 60_000, limit: 20, message: { error: { code: 'rate-limited', message: 'Terlalu banyak percobaan' } } });
  router.post('/private', limiter, auth, async (req, res) => {
    const { chatId, created } = await openPrivateChat(db, req.uid, req.body?.username);
    await syncFriends(db, setFriends, ...chatId.split('_'));
    res.status(created ? 201 : 200).json({ chatId });
  });
  return router;
}
