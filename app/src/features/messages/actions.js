import { dialogs } from '../../dialog/index.js';
import { button } from '../../design/components/button.js';
import { watchChats } from '../chats/chatService.js';
import { deleteMedia } from '../../services/api.js';
import { currentUser } from '../auth/authService.js';
import { tile } from '../../design/icons.js';
import { liveCamera } from './live.js';
import { pickDocument, pickPhoto } from './photo.js';
import { deleteMessage, react, sendMessage } from './messageService.js';

let sheet = null;
let preview = null;
let stop = () => {};
// Foto dan video ditutup seketika agar perlindungan layar tidak lepas saat masih terlihat.
function dismiss(element) {
  if (element.querySelector('.viewer, video')) return element.remove();
  element.classList.add('closing');
  setTimeout(() => element.remove(), 200);
}

export function closeSheet() {
  if (!sheet?.isConnected) return false;
  stop();
  stop = () => {};
  dismiss(sheet);
  sheet = null;
  return true;
}

function openSheet(host, ...children) {
  closeSheet();
  sheet = document.createElement('div');
  sheet.className = 'sheet';
  const panel = document.createElement('div');
  panel.className = 'sheet-panel';
  panel.append(...children, button('Tutup', closeSheet));
  if (preview) sheet.append(preview);
  preview = null;
  sheet.append(panel);
  sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSheet(); });
  host.append(sheet);
  return panel;
}

const failed = () => dialogs.alert('Aksi gagal');

function forward(host, uid, message) {
  const list = document.createElement('div');
  list.textContent = 'Memuat...';
  openSheet(host, list);
  stop = watchChats(uid, (chats) => list.replaceChildren(...chats.map((c) => button(c.name, () => {
    sendMessage(c.id, uid, message.text).catch(failed);
    closeSheet();
  }))), () => { list.textContent = 'Gagal memuat chat'; });
}

export function showActions({ host, chatId, uid, message, isLast, onReply, anchor }) {
  const row = document.createElement('div');
  row.className = 'reactions';
  for (const emoji of ['👍', '❤️', '😂', '😮', '😢', '🙏']) {
    row.append(button(emoji, () => {
      react(chatId, message.id, uid, message.reactions?.[uid] === emoji ? null : emoji).catch(failed);
      closeSheet();
    }));
  }
  const items = [row,
    button('Balas', () => { closeSheet(); onReply(message); }),
    ...(message.type === 'text' ? [button('Teruskan', () => forward(host, uid, message))] : [])];
  if (message.senderId === uid) {
    items.push(button('Hapus untuk semua', () => {
      const { media } = message;
      deleteMessage(chatId, message.id, uid, isLast)
        .then(async () => media && deleteMedia(await currentUser().getIdToken(), chatId, media.id))
        .catch(failed);
      closeSheet();
    }));
  }
  preview = anchor.cloneNode(true);
  openSheet(host, ...items);
}

export function showAttach(host, onFile) {
  const choose = (camera) => () => { closeSheet(); pickPhoto(camera, onFile); };
  openSheet(host, tile('camera', 'Kamera', choose(true)), tile('image', 'Galeri', choose(false)),
    tile('once', 'Sekali lihat', () => { closeSheet(); pickPhoto(false, (file) => onFile(file, 'once')); }),
    tile('live', 'Foto live', () => openLive(host, onFile)),
    tile('file', 'Dokumen', () => { closeSheet(); pickDocument((file) => onFile(file, true)); }));
}

export function showPhoto(host, src) {
  const img = Object.assign(document.createElement('img'), { className: 'viewer', src, alt: 'Foto' });
  openSheet(host, img);
}

export function onLongPress(el, fn) {
  let timer = null;
  let start = null;
  const cancel = () => clearTimeout(timer);
  el.addEventListener('pointerdown', (e) => {
    start = [e.clientX, e.clientY];
    timer = setTimeout(() => { navigator.vibrate?.(20); fn(); }, 450);
  });
  el.addEventListener('pointermove', (e) => { if (Math.hypot(e.clientX - start?.[0], e.clientY - start?.[1]) > 10) cancel(); });
  el.addEventListener('pointerup', cancel);
  el.addEventListener('pointercancel', cancel);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}

export function showOnce(host, src, onClose) {
  showPhoto(host, src);
  stop = onClose;
}

function openLive(host, onFile) {
  const camera = liveCamera((blob) => { closeSheet(); onFile(blob, 'live'); });
  openSheet(host, camera.element);
  stop = camera.close;
}

export const showMenu = (host, ...buttons) => { openSheet(host, ...buttons); };
