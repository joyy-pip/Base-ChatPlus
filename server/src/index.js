import { existsSync, readFileSync } from 'node:fs';
import { cert, initializeApp } from 'firebase-admin/app';
import { getDatabase } from 'firebase-admin/database';
import { getMessaging } from 'firebase-admin/messaging';
import { syncFriends } from './services/friends.js';
import { cleanupStories } from './services/stories.js';
import { notifyCall, notifyMessage } from './services/notify.js';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { createApp } from './app.js';
import { createMusic } from './services/music.js';

const ytKey = process.env.YOUTUBE_API_KEY
  ?? (existsSync('youtube.json') ? JSON.parse(readFileSync('youtube.json', 'utf8')).apiKey : '');
import { createScanner } from './services/scanner.js';

const vtKey = process.env.VT_API_KEY
  ?? (existsSync('virustotal.json') ? JSON.parse(readFileSync('virustotal.json', 'utf8')).apiKey : '');

const json = process.env.FIREBASE_SERVICE_ACCOUNT;
const source = json ? JSON.parse(json) : existsSync('serviceAccount.json') ? 'serviceAccount.json' : null;
const databaseURL = 'https://chatplus-dev-default-rtdb.asia-southeast1.firebasedatabase.app';
initializeApp({ databaseURL, ...(source && { credential: cert(source) }) });

const send = (message) => getMessaging().sendEachForMulticast(message);
const report = (error) => console.error('Notifikasi gagal:', error.message);
getFirestore().collection('chats').where('updatedAt', '>', new Date()).onSnapshot((snap) => {
  for (const change of snap.docChanges()) {
    if (change.type !== 'removed') notifyMessage(getFirestore(), send, change.doc.id, change.doc.data()).catch(report);
  }
}, report);
getDatabase().ref('calls').on('child_added', (s) => notifyCall(getFirestore(), send, s.key, s.val()).catch(report), report);

const setFriends = (a, b, on) => getDatabase().ref().update({ [`friends/${a}/${b}`]: on || null, [`friends/${b}/${a}`]: on || null });
getFirestore().collection('chats').get()
  .then((snap) => Promise.all(snap.docs.map((d) => syncFriends(getFirestore(), setFriends, ...d.get('memberIds')))))
  .catch((e) => console.error('Sinkron teman gagal:', e.message));
const app = createApp({ music: createMusic({ key: ytKey }), scan: createScanner({ key: vtKey }), setFriends, db: getFirestore(), verifyToken: (token) => getAuth().verifyIdToken(token) });
const port = process.env.PORT ?? process.env.SERVER_PORT ?? 3000;
app.listen(port, () => console.log(`CHATPLUS API di port ${port}`));

if (existsSync('ngrok.json')) {
  const { authtoken, domain } = JSON.parse(readFileSync('ngrok.json', 'utf8'));
  const { default: ngrok } = await import('@ngrok/ngrok');
  const tunnel = await ngrok.forward({ addr: Number(port), authtoken, domain });
  console.log(`HTTPS: ${tunnel.url()}`);
}

const sweep = () => cleanupStories(getFirestore(), 'uploads/stories').catch((e) => console.error(e.message));
sweep();
setInterval(sweep, 3_600_000);
