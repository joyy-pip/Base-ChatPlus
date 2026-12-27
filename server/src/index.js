import { existsSync, readFileSync } from 'node:fs';
import { cert, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { createApp } from './app.js';

const json = process.env.FIREBASE_SERVICE_ACCOUNT;
const source = json ? JSON.parse(json) : existsSync('serviceAccount.json') ? 'serviceAccount.json' : null;
initializeApp(source ? { credential: cert(source) } : undefined);

const app = createApp({ db: getFirestore(), verifyToken: (token) => getAuth().verifyIdToken(token) });
const port = process.env.PORT ?? process.env.SERVER_PORT ?? 3000;
app.listen(port, () => console.log(`CHATPLUS API di port ${port}`));

if (existsSync('ngrok.json')) {
  const { authtoken, domain } = JSON.parse(readFileSync('ngrok.json', 'utf8'));
  const { default: ngrok } = await import('@ngrok/ngrok');
  const tunnel = await ngrok.forward({ addr: Number(port), authtoken, domain });
  console.log(`HTTPS: ${tunnel.url()}`);
}
