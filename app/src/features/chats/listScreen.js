import { navigate } from '../../core/router.js';
import { button } from '../../design/components/button.js';
import { errorState } from '../../design/components/errorState.js';
import { input } from '../../design/components/input.js';
import { spinner } from '../../design/components/spinner.js';
import { currentUser } from '../auth/authService.js';
import { watchChats } from './chatService.js';
import { openRoom } from '../messages/roomScreen.js';
import { filterChats } from './filterChats.js';

const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });

function row(chat) {
  const el = make('li', 'chat-row');
  el.addEventListener('click', () => openRoom(chat));
  const info = make('div', 'chat-info');
  info.append(make('strong', '', chat.name), make('span', '', chat.last));
  el.append(make('span', 'chat-initial', chat.name.charAt(0).toUpperCase()), info,
    make('span', chat.unread ? 'badge' : '', chat.unread ? String(chat.unread) : ''));
  return el;
}

export function listScreens() {
  return {
    home: () => {
      const el = make('section', 'screen home');
      const search = input('Cari chat', 'search');
      const list = make('ul', 'chat-list');
      const body = make('div', '');
      body.append(spinner());
      let chats = null;
      let stop = () => {};
      const draw = () => {
        if (!chats) return;
        const found = filterChats(chats, search.field.value);
        list.replaceChildren(...found.map(row));
        body.replaceChildren(found.length ? list : make('p', '', chats.length ? 'Tidak ditemukan' : 'Belum ada chat'));
      };
      const load = () => {
        stop();
        body.replaceChildren(spinner());
        stop = watchChats(currentUser().uid, (data) => { chats = data; draw(); },
          () => body.replaceChildren(errorState('Gagal memuat chat', load)));
      };
      search.field.addEventListener('input', draw);
      const nav = make('nav', 'tabs');
      for (const [label, target] of [['Chats'], ['Updates'], ['Komunitas'], ['Calls'], ['Setelan', 'profile']]) {
        const tab = button(label, () => (target ? navigate(target) : label !== 'Chats' && alert('Segera hadir')));
        nav.append(tab);
      }
      el.append(make('h1', '', 'CHATPLUS'), search.el, body, button('+ Chat baru', () => navigate('newChat')), nav);
      el.cleanup = () => stop();
      load();
      return el;
    },
  };
}
