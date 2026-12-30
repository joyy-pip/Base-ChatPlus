import cors from 'cors';
import { musicRouter } from './routes/music.js';
import { createMusic } from './services/music.js';
import { sentinelRouter } from './routes/sentinel.js';
import { createScanner } from './services/scanner.js';
import express from 'express';
import { requireAuth } from './middleware/auth.js';
import { avatarRouter } from './routes/avatar.js';
import { chatsRouter } from './routes/chats.js';
import { mediaRouter } from './routes/media.js';
import { devicesRouter } from './routes/devices.js';
import { storiesRouter } from './routes/stories.js';
import { safetyRouter } from './routes/safety.js';
import { profileRouter } from './routes/profile.js';

export function createApp({ db, verifyToken, uploadDir = 'uploads', setFriends = async () => {}, music = createMusic({ key: '' }), scan = createScanner({ key: '' }) }) {
  const app = express();
  app.set('trust proxy', 'loopback');
  app.use(cors({ origin: ['https://localhost', 'http://localhost:5173'] }));
  app.use(express.json({ limit: '10kb' }));
  app.get('/health', (req, res) => res.json({ ok: true }));
  app.use('/v1/profile', profileRouter({ db, auth: requireAuth(verifyToken) }));
  app.use('/v1/avatar', avatarRouter({ db, auth: requireAuth(verifyToken), uploadDir }));
  app.use('/v1/chats', chatsRouter({ db, setFriends, auth: requireAuth(verifyToken) }));
  app.use('/v1/chats/:chatId/media', mediaRouter({ db, auth: requireAuth(verifyToken), uploadDir }));
  app.use('/v1/devices', devicesRouter({ db, auth: requireAuth(verifyToken) }));
  app.use('/v1/stories', storiesRouter({ db, auth: requireAuth(verifyToken), uploadDir }));
  app.use('/v1/sentinel', sentinelRouter({ auth: requireAuth(verifyToken), scan }));
  app.use('/v1/music', musicRouter({ auth: requireAuth(verifyToken), music }));
  app.use('/v1', safetyRouter({ db, auth: requireAuth(verifyToken), setFriends }));
  app.use((err, req, res, next) => {
    const status = err.status ?? 500;
    if (status === 500) console.error(err);
    const code = err.code ?? (status === 500 ? 'internal' : 'bad-request');
    res.status(status).json({ error: { code, message: status === 500 ? 'Terjadi kesalahan server' : err.message } });
  });
  return app;
}
