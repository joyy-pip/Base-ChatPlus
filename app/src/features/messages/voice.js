import { dialogs } from '../../dialog/index.js';
import { button } from '../../design/components/button.js';
import { fetchMedia } from '../../services/api.js';
import { currentUser } from '../auth/authService.js';
import { formatDuration } from './duration.js';

const players = new Map();

export function voiceElement(chatId, media) {
  if (players.has(media.id)) return players.get(media.id);
  const box = Object.assign(document.createElement('span'), { className: 'voice' });
  const play = button(`▶ ${formatDuration(media.duration)}`, async () => {
    play.disabled = true;
    try {
      const blob = await fetchMedia(await currentUser().getIdToken(), chatId, media.id);
      const audio = Object.assign(document.createElement('audio'), { controls: true, src: URL.createObjectURL(blob) });
      box.replaceChildren(audio);
      await audio.play();
    } catch {
      play.disabled = false;
      dialogs.alert('Gagal memutar voice note');
    }
  });
  box.append(play);
  players.set(media.id, box);
  return box;
}

export const pauseVoices = () => players.forEach((box) => box.querySelector('audio')?.pause());

export async function startRecording(footer, onDone) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 32000 });
  const chunks = [];
  const started = Date.now();
  let send = false;
  const bar = Object.assign(document.createElement('footer'), { className: 'composer recording' });
  const time = document.createElement('strong');
  const finish = (keep) => { if (recorder.state === 'recording') { send = keep; recorder.stop(); } };
  const tick = () => {
    const seconds = (Date.now() - started) / 1000;
    time.textContent = `🔴 Merekam ${formatDuration(seconds)}`;
    if (seconds >= 300) finish(true);
  };
  const timer = setInterval(tick, 500);
  recorder.addEventListener('dataavailable', (e) => chunks.push(e.data));
  recorder.addEventListener('stop', () => {
    clearInterval(timer);
    stream.getTracks().forEach((track) => track.stop());
    bar.remove();
    footer.hidden = false;
    const duration = Math.round((Date.now() - started) / 1000);
    if (send && duration >= 1) onDone(new Blob(chunks, { type: 'audio/webm' }), duration);
  });
  bar.append(button('✕', () => finish(false)), time, button('➤', () => finish(true)));
  footer.hidden = true;
  footer.after(bar);
  recorder.start();
  tick();
  return () => finish(false);
}
