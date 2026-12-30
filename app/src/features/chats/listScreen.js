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
import { closeSheet, onLongPress, showMenu } from '../messages/actions.js';
import { createSidebar, setActive } from './sidebar.js';
import { archiveLocked, closeLock, openLock } from './lockScreen.js';
import { closeMusicMenu, createMusicMenu } from './musicMenu.js';
import { closeCrop } from '../profile/cropper.js';
import { shouldRefresh } from './pull.js';
import { closeSentinel, openSentinel } from '../sentinel/screen.js';
import { closeMusic, openMusic } from '../music/screen.js';
import { newMessages } from './newCard.js';
import { loadProfile, logout } from '../auth/authService.js';
import { arrange } from './arrange.js';
import { setPref, watchPrefs } from './chatPrefs.js';
import { fillAvatar } from '../avatar/avatar.js';

const svg = (d) => '<svg class="mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="' + d + '"/></svg>';
const PIN = svg('M9 3h6l-1 6 3 4H7l3-4zM12 13v8');
const MUTED = svg('M6 16V10a6 6 0 0 1 12 0v6zM10 20h4M3 3l18 18');

let leaveArchive = () => false;
export const closeArchive = () => closeMusicMenu() || closeSentinel() || closeMusic() || closeCrop() || closeLock() || leaveArchive();
let archiveOwner = null;

const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
const initial = (name) => name.charAt(0).toUpperCase();

function row(chat, onHold) {
const el = make('li', 'chat-row');
let held = false;
el.addEventListener('pointerdown', () => { held = false; });
onLongPress(el, () => { held = true; onHold(chat); });
el.addEventListener('click', () => { if (!held) openRoom(chat); });
  const info = make('div', 'chat-info');
  const name = make('strong', '', chat.name);
if (chat.pinned) name.insertAdjacentHTML('beforeend', PIN);
if (chat.muted) name.insertAdjacentHTML('beforeend', MUTED);
info.append(name, make('span', '', chat.last));
  const face = make('span', 'chat-initial', initial(chat.name));
  if (chat.photoPath) fillAvatar(face, chat.uid);
  el.append(face, info,
    make('span', chat.unread ? 'badge' : '', chat.unread ? String(chat.unread) : ''));
  return el;
}

function story(label, letter, kind, onClick, uid) {
  const el = make('button', `story ${kind}`);
  const ring = make('span', 'ring');
  const face = make('span', 'face', letter);
  if (uid) fillAvatar(face, uid);
  ring.append(face);
  el.append(ring, make('small', '', label));
  el.addEventListener('click', onClick);
  return el;
}

function dock() {
  const nav = make('nav', 'dock');
  let musicMenu;
  const tabs = [['chat', 'Chat'], ['group', 'Komunitas'], ['music', 'Musik'], ['phone', 'Panggilan'], ['gear', 'Setelan']];
  for (const [icon, label] of tabs) {
    const tab = iconButton(icon, label, () => {
      tab.classList.remove('tap');
      void tab.offsetWidth;
      tab.classList.add('tap');
      const all = [...nav.children];
      if (label === 'Musik') {
        musicMenu ??= createMusicMenu(document, nav.parentElement, (name) => (name !== 'Live' && setActive(all, tab), name === 'Musik' ? openMusic() : name === 'Sentinel' ? openSentinel() : dialogs.alert(`${name}: segera hadir`)));
        return musicMenu.toggle();
      }
      setActive(all, tab);
      if (label === 'Setelan') setTimeout(() => navigate('profile'), 450);
      else if (label !== 'Chat') setTimeout(async () => {
        await dialogs.alert(`${label}: segera hadir`);
        if (label !== 'Musik') setActive(all, all[0]);
      }, 500);
    }, `dock-tab ${icon === 'music' ? 'music' : ''} ${icon === 'chat' ? 'active' : ''}`);
    tab.append(make('small', '', label));
if (icon === 'music') {
const logo = Object.assign(document.createElement('img'), { className: 'dock-logo', src: '/logo.png', alt: '' });
logo.addEventListener('error', () => { logo.src = '/maskot-halo.png'; }, { once: true });
tab.querySelector('svg')?.replaceWith(logo);
}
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
      const logo = make('h1', 'logo', 'Chat');
      logo.append(make('span', '', 'Plus'));
      const side = createSidebar(document, el, [
        ['Profil saya', () => navigate('profile'), 'user', '#A9E4FF'],
        ['Chat baru', () => navigate('newChat'), 'chat', '#FFE070'],
        ['Chat diarsipkan', () => openLock(() => { archivedView = true; draw(); }), 'lock', '#C3B5FF'],
        ['Riwayat panggilan (segera)', () => dialogs.alert('Riwayat panggilan: segera hadir'), 'phone', '#8FE0B5'],
        ['Kontak diblokir (segera)', () => dialogs.alert('Daftar kontak diblokir: segera hadir'), 'block', '#FF9DB0'],
        ['Tema (segera)', () => dialogs.alert('Pilihan tema: segera hadir'), 'palette', '#FFC98A'],
        ['Tentang', () => dialogs.alert('CHATPLUS. Your Conversations, Connected.'), 'info', '#D5DEEE'],
        ['Keluar', async () => { if (await dialogs.confirm('Keluar dari akun?')) logout(); }, 'exit', '#FF9DB0'],
      ], (top) => {
        const { uid } = currentUser();
        const face = make('span', 'chat-initial', '?');
        const who = make('span', '', 'Profil');
        top.append(face, who);
        fillAvatar(face, uid);
        loadProfile(uid).then((p) => { if (p) who.textContent = p.displayName; }).catch(() => {});
      });
      head.append(iconButton('menu', 'Buka menu', side.open), logo, iconButton('search', 'Cari', () => {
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
let stopPrefs = () => {};
let prefs = {};
let archivedView = false;
leaveArchive = () => {
if (!el.isConnected) return false;
if (side.close()) return true;
if (!archivedView) return false;
archivedView = false;
draw();
return true;
};
const hold = (chat) => {
const toggle = (key, on, off) => button(chat[key] ? off : on, () => {
closeSheet();
setPref(currentUser().uid, chat.id, { [key]: !chat[key] }).catch(() => dialogs.alert('Aksi gagal'));
});
showMenu(el, toggle('pinned', 'Sematkan', 'Lepas sematan'),
toggle('archived', 'Arsipkan', 'Keluarkan dari arsip'),
toggle('muted', 'Bisukan', 'Bunyikan'));
};
      if (archiveOwner !== currentUser().uid) { archivedView = false; archiveOwner = currentUser().uid; }
      const hide = () => {
        if (!document.hidden || !archivedView) return;
        archivedView = false;
        draw();
      };
      document.addEventListener('visibilitychange', hide);
      const news = make('div', 'new-card');
      const newsText = make('p', '');
      news.append(newsText, Object.assign(document.createElement('img'), { src: '/maskot-lompat.png', alt: 'Maskot ChatPlus melompat senang' }));
      news.hidden = true;
      const draw = () => {
        if (!chats) return;
        const count = newMessages(chats, prefs);
        news.hidden = !count;
        newsText.textContent = `Hore! Ada ${count} pesan baru buat kamu.`;
        const { visible, archivedCount } = arrange(filterChats(chats, search.field.value), prefs,
{ archivedView, searching: Boolean(search.field.value.trim()), locked: archiveLocked() });
const found = visible.filter((c) => !unreadOnly || c.unread);
list.replaceChildren(...found.map((c) => row(c, hold)));
const nodes = [found.length ? list : make('p', '', chats.length ? 'Tidak ada chat' : 'Belum ada chat')];
if (archivedView || archivedCount) {
const toggle = button(archivedView ? 'Kembali ke chat' : 'Diarsipkan (' + archivedCount + ')', () => {
if (!archivedView) return openLock(() => { archivedView = true; draw(); });
            archivedView = false;
draw();
});
toggle.classList.add('archive-toggle');
nodes.unshift(toggle);
}
body.replaceChildren(...nodes);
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
          g.stories.every((s) => s.viewed) && !g.mine ? 'seen' : 'rgb', () => viewStories(g, drawStories), g.uid)));
      };
      const load = () => {
        drawStories();
        stop();
stopPrefs();
body.replaceChildren(spinner());
stopPrefs = watchPrefs(currentUser().uid, (data) => { prefs = data; draw(); });
        stop = watchChats(currentUser().uid, (data) => { chats = data; draw(); },
          () => body.replaceChildren(errorState('Gagal memuat chat', load)));
      };
      search.field.addEventListener('input', draw);
      const pull = make('div', 'pull');
      let startY = null;
      let distance = 0;
      el.addEventListener('touchstart', (e) => {
        const free = window.scrollY <= 0 && !e.target.closest('.drawer, .sheet, .dock, .music-menu');
        startY = free ? e.touches[0].clientY : null;
        distance = 0;
      }, { passive: true });
      el.addEventListener('touchmove', (e) => {
        if (startY === null) return;
        distance = e.touches[0].clientY - startY;
        pull.classList.toggle('on', distance > 30);
        pull.textContent = shouldRefresh(window.scrollY, distance) ? 'Lepas untuk memuat ulang' : 'Tarik untuk memuat ulang';
      }, { passive: true });
      el.addEventListener('touchend', () => {
        const go = startY !== null && shouldRefresh(window.scrollY, distance);
        startY = null;
        if (!go) return pull.classList.remove('on');
        pull.textContent = 'Memuat ulang…';
        load();
        setTimeout(() => pull.classList.remove('on'), 700);
      });
      el.append(head, pull, search.el, stories, filters, news, body,
        iconButton('plus', 'Chat baru', () => navigate('newChat'), 'fab'), dock());
      el.cleanup = () => { stop(); stopPrefs(); closeSheet(); side.close(); closeLock(); document.removeEventListener('visibilitychange', hide); };
      load();
      return el;
    },
  };
}
