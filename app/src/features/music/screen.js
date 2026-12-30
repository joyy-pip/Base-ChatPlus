import { musicRequest } from '../../services/api.js';
import { currentUser } from '../auth/authService.js';
import { step } from './queue.js';

let current = null;
export const closeMusic = () => (current ? (current(), true) : false);

const youtube = () => new Promise((resolve, reject) => {
  if (window.YT?.Player) return resolve(window.YT);
  window.onYouTubeIframeAPIReady = () => resolve(window.YT);
  const script = Object.assign(document.createElement('script'), { src: 'https://www.youtube.com/iframe_api' });
  script.onerror = () => { script.remove(); reject(new Error('YouTube tidak bisa dimuat')); };
  document.head.append(script);
});

export function openMusic() {
  closeMusic();
  const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
  const tap = (className, text, run) => {
    const b = make('button', className, text);
    b.type = 'button';
    b.addEventListener('click', run);
    return b;
  };
  const store = 'music-favorites:' + currentUser().uid;
  const favorites = () => JSON.parse(localStorage.getItem(store) ?? '[]');
  const el = make('div', 'music-screen');
  const stage = make('div', 'music-stage');
  const slot = make('div', '');
  const title = make('h2', '');
  const artist = make('p', '');
  const list = make('div', 'music-list');
  const note = make('p', 'music-note');
  let queue = [];
  let index = -1;
  let player = null;
  let ready = false;

  const show = (songs, empty = 'Belum ada lagu') => {
    list.replaceChildren(...songs.map((song, i) => {
      const row = tap('music-row', '', () => { queue = songs; play(i); });
      const img = Object.assign(make('img', ''), { src: song.thumb, alt: '' });
      const text = make('span', '', song.title);
      text.append(make('small', '', song.artist));
      row.append(img, text);
      return row;
    }));
    note.textContent = songs.length ? '' : empty;
  };
  const heart = () => { like.textContent = favorites().some((s) => s.id === queue[index]?.id) ? '♥ Favorit' : '♡ Favorit'; };
  async function play(i) {
    index = i;
    const song = queue[i];
    if (!song) return;
    stage.hidden = false;
    title.textContent = song.title;
    artist.textContent = song.artist;
    heart();
    el.scrollTop = 0;
    if (player) { if (ready) player.loadVideoById(song.id); return; }
    player = true;
    try {
      const YT = await youtube();
      if (!el.isConnected) return;
      player = new YT.Player(slot, {
        width: '100%', height: '100%', videoId: queue[index].id,
        playerVars: { playsinline: 1, autoplay: 1, origin: location.origin },
        events: {
          onReady: () => { ready = true; player.loadVideoById(queue[index].id); },
          onStateChange: (e) => { if (e.data === YT.PlayerState.ENDED) move(1); },
          onError: () => { note.textContent = 'Lagu ini tidak bisa diputar di aplikasi. Pilih yang lain.'; },
        },
      });
      player.getIframe().referrerPolicy = 'strict-origin-when-cross-origin';
    } catch (error) {
      player = null;
      note.textContent = error.message;
    }
  }
  const move = (direction) => { const next = step(queue.length, index, direction); if (next >= 0) play(next); };
  const fetchList = async (path) => {
    list.replaceChildren();
    note.textContent = 'Memuat…';
    try {
      show(await musicRequest(await currentUser().getIdToken(), path), 'Tidak ada hasil');
    } catch (error) {
      note.textContent = error.message;
    }
  };

  const field = Object.assign(make('input', ''), { type: 'search', placeholder: 'Cari lagu atau penyanyi', maxLength: 80 });
  field.setAttribute('aria-label', 'Cari lagu');
  const find = () => { if (field.value.trim()) fetchList('search?q=' + encodeURIComponent(field.value.trim())); };
  field.addEventListener('keydown', (e) => { if (e.key === 'Enter') { field.blur(); find(); } });
  const like = tap('music-chip', '♡ Favorit', () => {
    const song = queue[index];
    const saved = favorites();
    const next = saved.some((s) => s.id === song.id) ? saved.filter((s) => s.id !== song.id) : [...saved, song];
    localStorage.setItem(store, JSON.stringify(next));
    heart();
  });
  const controls = make('div', 'music-controls');
  controls.append(tap('music-chip', '⏮', () => move(-1)), tap('music-chip main', '⏯', () => {
    if (!ready) return;
    if (player.getPlayerState() === 1) player.pauseVideo();
    else player.playVideo();
  }), tap('music-chip', '⏭', () => move(1)), like);
  const frame = make('div', 'music-frame');
  frame.append(slot);
  stage.append(frame, title, artist, controls);
  stage.hidden = true;
  const tabs = make('div', 'music-tabs');
  tabs.append(tap('music-chip', 'Populer', () => fetchList('popular')), tap('music-chip', 'Favoritku', () => show(favorites(), 'Belum ada favorit')), tap('music-chip', 'Cari', find));
  const hidden = () => { if (document.hidden && ready) player.pauseVideo(); };
  document.addEventListener('visibilitychange', hidden);
  current = () => {
    current = null;
    document.removeEventListener('visibilitychange', hidden);
    if (ready) player.destroy();
    el.remove();
  };
  el.append(tap('music-back', '‹ Kembali', closeMusic), make('h1', '', 'Musik'), stage, field, tabs, note, list,
    make('small', '', 'Sumber lagu: YouTube. Memakai fitur ini berarti menyetujui Ketentuan YouTube (youtube.com/t/terms) dan Kebijakan Privasi Google (policies.google.com/privacy).'));
  document.body.append(el);
  fetchList('popular');
}
