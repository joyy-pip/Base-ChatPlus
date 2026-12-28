import { button } from '../../design/components/button.js';
import { fetchMedia } from '../../services/api.js';
import { currentUser } from '../auth/authService.js';

const players = new Map();
const video = (props) => Object.assign(document.createElement('video'), { playsInline: true, ...props });

export function liveElement(chatId, media) {
  if (players.has(media.id)) return players.get(media.id);
  const box = Object.assign(document.createElement('span'), { className: 'live' });
  const view = video({ className: 'photo' });
  box.append(view, Object.assign(document.createElement('small'), { textContent: '◎ LIVE · ketuk untuk memutar' }));
  box.addEventListener('click', () => { view.currentTime = 0; view.play().catch(() => {}); });
  currentUser().getIdToken()
    .then((t) => fetchMedia(t, chatId, media.id))
    .then((blob) => { view.src = URL.createObjectURL(new Blob([blob], { type: 'video/webm' })) + '#t=0.1'; })
    .catch(() => players.delete(media.id));
  players.set(media.id, box);
  return box;
}

export const pauseLive = () => players.forEach((box) => box.querySelector('video').pause());

export function liveCamera(onSend) {
  const root = document.createElement('div');
  const view = video({ className: 'viewer', autoplay: true, muted: true });
  const actions = document.createElement('div');
  let stream = null;
  let recorder = null;
  let closed = false;
  let facing = 'environment';

  const release = () => stream?.getTracks().forEach((track) => track.stop());
  async function start() {
    release();
    actions.replaceChildren();
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 } }, audio: true });
    } catch {
      actions.textContent = 'Kamera tidak bisa dipakai. Cek izin aplikasi.';
      return;
    }
    if (closed) return release();
    Object.assign(view, { src: '', srcObject: stream, muted: true, loop: false });
    actions.replaceChildren(
      button('● Ambil foto live (3 detik)', record),
      button('🔄 Ganti kamera', () => { facing = facing === 'user' ? 'environment' : 'user'; start(); }));
  }

  function record() {
    const chunks = [];
    actions.textContent = '🔴 Merekam...';
    recorder = new MediaRecorder(stream, { mimeType: 'video/webm', videoBitsPerSecond: 2500000 });
    recorder.addEventListener('dataavailable', (e) => chunks.push(e.data));
    recorder.addEventListener('stop', () => {
      release();
      if (closed) return;
      const blob = new Blob(chunks, { type: 'video/webm' });
      Object.assign(view, { srcObject: null, src: URL.createObjectURL(blob), muted: false, loop: true });
      view.play().catch(() => {});
      actions.replaceChildren(button('➤ Kirim', () => onSend(blob)), button('Ulangi', start));
    });
    recorder.start();
    setTimeout(() => { if (recorder.state === 'recording') recorder.stop(); }, 3000);
  }

  root.append(view, actions);
  start();
  return { element: root, close: () => { closed = true; view.pause(); release(); } };
}
