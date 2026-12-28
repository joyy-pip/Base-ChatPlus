import { back, navigate } from '../../core/router.js';
import { button } from '../../design/components/button.js';
import { currentUser } from '../auth/authService.js';
import { markRead, sendMessage, watchMessages } from './messageService.js';

let chat = null;
export function openRoom(next) { chat = next; navigate('room'); }

const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
const clock = (stamp) => stamp?.toDate().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) ?? '';

export function roomScreens() {
  return {
    room: () => {
      const { id, name } = chat;
      const { uid } = currentUser();
      const el = make('section', 'room');
      const header = make('header', 'room-head');
      header.append(button('‹', back), make('h1', '', name));
      const list = make('div', 'messages', 'Memuat...');
      const field = Object.assign(document.createElement('input'), { placeholder: 'Tulis pesan', maxLength: 4000 });
      const send = () => {
        const text = field.value.trim();
        if (!text) return;
        field.value = '';
        sendMessage(id, uid, text).catch(() => alert('Pesan gagal dikirim'));
      };
      field.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
      const footer = make('footer', 'composer');
      footer.append(field, button('➤', send));
      el.append(header, list, footer);

      let count = 30;
      let stop = () => {};
      let lastSeen = '';
      let older = false;
      const load = () => {
        stop();
        stop = watchMessages(id, count, (messages) => {
          const fromBottom = list.scrollHeight - list.scrollTop;
          const atBottom = fromBottom - list.clientHeight < 80;
          const last = messages.at(-1);
          const isNew = last && last.id !== lastSeen;
          const items = messages.map((m) => {
            const item = make('div', m.senderId === uid ? 'bubble mine' : 'bubble', m.text);
            item.append(make('small', '', m.pending ? 'mengirim...' : clock(m.createdAt)));
            return item;
          });
          if (messages.length >= count) {
            items.unshift(button('Pesan lama', () => { count += 30; older = true; load(); }));
          }
          list.replaceChildren(...(items.length ? items : [make('p', '', 'Belum ada pesan')]));
          if (!older && (atBottom || (isNew && last.senderId === uid))) list.scrollTop = list.scrollHeight;
          else list.scrollTop = list.scrollHeight - fromBottom;
          older = false;
          if (isNew) {
            lastSeen = last.id;
            markRead(id, uid);
          }
        }, () => { list.textContent = 'Gagal memuat pesan'; });
      };
      el.cleanup = () => stop();
      load();
      return el;
    },
  };
}
