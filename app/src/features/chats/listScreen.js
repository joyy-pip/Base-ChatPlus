import { dialogs } from '../../dialog/index.js';
import { navigate } from '../../core/router.js';
import { button } from '../../design/components/button.js';
import { errorState } from '../../design/components/errorState.js';
import { input } from '../../design/components/input.js';
import { spinner } from '../../design/components/spinner.js';
import { iconButton } from '../../design/icons.js';
import { currentUser } from '../auth/authService.js';
import { openRoom } from '../messages/roomScreen.js';
import { watchChats } from './chatService.js';
import { addStory, loadStories, viewStories } from '../stories/stories.js';
import { filterChats } from './filterChats.js';

const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
const initial = (name) => name.charAt(0).toUpperCase();

function row(chat) {
  const el = make('li', 'chat-row');
  el.addEventListener('click', () => openRoom(chat));
  const info = make('div', 'chat-info');
  info.append(make('strong', '', chat.name), make('span', '', chat.last));
  el.append(make('span', 'chat-initial', initial(chat.name)), info,
    make('span', chat.unread ? 'badge' : '', chat.unread ? String(chat.unread) : ''));
  return el;
}

function story(label, letter, kind, onClick) {
  const el = make('button', `story ${kind}`);
  const ring = make('span', 'ring');
  ring.append(make('span', 'face', letter));
  el.append(ring, make('small', '', label));
  el.addEventListener('click', onClick);
  return el;
}

function dock() {
  const nav = make('nav', 'dock');
  const tabs = [['chat', 'Chat'], ['group', 'Komunitas'], ['music', 'Musik'], ['phone', 'Panggilan'], ['gear', 'Setelan']];
  for (const [icon, label] of tabs) {
    const tab = iconButton(icon, label, () => {
      tab.classList.remove('tap');
      void tab.offsetWidth;
      tab.classList.add('tap');
      if (label === 'Setelan') setTimeout(() => navigate('profile'), 450);
      else if (label !== 'Chat') setTimeout(() => dialogs.alert(`${label}: segera hadir`), 500);
    }, `dock-tab ${icon === 'music' ? 'music' : ''} ${icon === 'chat' ? 'active' : ''}`);
    tab.append(make('small', '', label));
    nav.append(tab);
  }
  return nav;
}

export function listScreens() {
  return {
    home: () => {
      const el = make('section', 'screen home');
      const search = input('Cari chat', 'search');
      search.el.hidden = true;
      const head = make('header', 'home-head');
      const logo = make('h1', 'logo', 'CHAT');
      logo.append(make('span', '', 'PLUS'));
      head.append(logo, iconButton('search', 'Cari', () => {
        search.el.hidden = !search.el.hidden;
        if (!search.el.hidden) search.field.focus();
      }));
      const stories = make('div', 'stories');
      const filters = make('div', 'filters');
      const list = make('ul', 'chat-list');
      const body = make('div', '');
      body.append(spinner());
      let chats = null;
      let unreadOnly = false;
      let stop = () => {};
      const draw = () => {
        if (!chats) return;
        const found = filterChats(chats, search.field.value).filter((c) => !unreadOnly || c.unread);
        list.replaceChildren(...found.map(row));
        body.replaceChildren(found.length ? list : make('p', '', chats.length ? 'Tidak ada chat' : 'Belum ada chat'));
      };
      for (const [label, unread] of [['Semua', false], ['Belum dibaca', true], ['Personal', false]]) {
        const chip = button(label, () => {
          unreadOnly = unread;
          filters.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === chip));
          draw();
        });
        if (label === 'Semua') chip.classList.add('on');
        filters.append(chip);
      }
      const drawStories = async () => {
        const add = story('Tambah', '+', 'add', () => addStory(drawStories));
        if (!stories.childElementCount) stories.append(add);
        const groups = await loadStories().catch(() => []);
        groups.sort((a, b) => Number(b.mine) - Number(a.mine));
        stories.replaceChildren(add, ...groups.map((g) => story(g.mine ? 'Story Anda' : g.name, initial(g.name),
          g.stories.every((s) => s.viewed) && !g.mine ? 'seen' : 'rgb', () => viewStories(g, drawStories))));
      };
      const load = () => {
        drawStories();
        stop();
        body.replaceChildren(spinner());
        stop = watchChats(currentUser().uid, (data) => { chats = data; draw(); },
          () => body.replaceChildren(errorState('Gagal memuat chat', load)));
      };
      search.field.addEventListener('input', draw);
      el.append(head, search.el, stories, filters, body,
        iconButton('plus', 'Chat baru', () => navigate('newChat'), 'fab'), dock());
      el.cleanup = () => stop();
      load();
      return el;
    },
  };
}
