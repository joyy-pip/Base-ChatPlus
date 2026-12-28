import { button } from '../../design/components/button.js';
import { watchChats } from '../chats/chatService.js';
import { deleteMessage, react, sendMessage } from './messageService.js';

let sheet = null;
let stop = () => {};
export function closeSheet() {
  if (!sheet?.isConnected) return false;
  stop();
  stop = () => {};
  sheet.remove();
  return true;
}

function openSheet(host, ...children) {
  closeSheet();
  sheet = document.createElement('div');
  sheet.className = 'sheet';
  const panel = document.createElement('div');
  panel.className = 'sheet-panel';
  panel.append(...children, button('Tutup', closeSheet));
  sheet.append(panel);
  sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSheet(); });
  host.append(sheet);
  return panel;
}

const failed = () => alert('Aksi gagal');

function forward(host, uid, message) {
  const list = document.createElement('div');
  list.textContent = 'Memuat...';
  openSheet(host, list);
  stop = watchChats(uid, (chats) => list.replaceChildren(...chats.map((c) => button(c.name, () => {
    sendMessage(c.id, uid, message.text).catch(failed);
    closeSheet();
  }))), () => { list.textContent = 'Gagal memuat chat'; });
}

export function showActions({ host, chatId, uid, message, isLast, onReply }) {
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
    button('Teruskan', () => forward(host, uid, message))];
  if (message.senderId === uid) {
    items.push(button('Hapus untuk semua', () => {
      deleteMessage(chatId, message.id, uid, isLast).catch(failed);
      closeSheet();
    }));
  }
  openSheet(host, ...items);
}
