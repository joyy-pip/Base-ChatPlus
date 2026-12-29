import { dialogs } from '../../dialog/index.js';
import { button } from '../../design/components/button.js';
import { storyRequest, uploadStory } from '../../services/api.js';
import { currentUser } from '../auth/authService.js';

const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
const token = () => currentUser().getIdToken();
let overlay = null;
let release = () => {};

export function closeStory() {
  if (!overlay) return false;
  release();
  overlay.remove();
  overlay = null;
  return true;
}

function open(...children) {
  closeStory();
  overlay = make('div', 'story-view');
  overlay.append(...children);
  document.body.append(overlay);
  return overlay;
}

export const loadStories = async () => (await storyRequest(await token())).groups;

export function addStory(onDone) {
  const field = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*,video/*' });
  field.addEventListener('change', () => {
    const file = field.files[0];
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) return dialogs.alert('Story maksimal 50 MB');
    const video = file.type.startsWith('video/');
    const url = URL.createObjectURL(file);
    const media = Object.assign(document.createElement(video ? 'video' : 'img'), { src: url, className: 'story-media' });
    if (video) Object.assign(media, { controls: true, playsInline: true });
    const caption = Object.assign(document.createElement('input'), { className: 'story-caption', placeholder: 'Tambah keterangan', maxLength: 200 });
    const send = button('Kirim story', async () => {
      if (video && media.duration > 61) return dialogs.alert('Video story maksimal 60 detik');
      send.disabled = true;
      try {
        await uploadStory(await token(), file, caption.value.trim(), (p) => { send.textContent = `Mengunggah ${p}%`; });
        closeStory();
        onDone();
      } catch (error) {
        dialogs.alert(error.message);
        send.disabled = false;
        send.textContent = 'Kirim story';
      }
    });
    open(media, caption, send, button('Batal', closeStory));
    release = () => URL.revokeObjectURL(url);
  });
  field.click();
}

export function viewStories(group, onDone) {
  let index = group.stories.findIndex((s) => !s.viewed);
  if (index < 0) index = 0;
  let timer = null;
  let url = null;
  let turn = 0;
  const bars = make('div', 'story-bars');
  const stage = make('div', 'story-stage');
  const info = make('p', 'story-info');
  const actions = make('div', '');
  const clear = () => { clearTimeout(timer); turn += 1; if (url) URL.revokeObjectURL(url); url = null; };
  const finish = () => { closeStory(); onDone(); };

  async function show() {
    clear();
    const mine = turn;
    const story = group.stories[index];
    bars.replaceChildren(...group.stories.map((_, i) => make('span', i <= index ? 'on' : '')));
    stage.textContent = 'Memuat...';
    info.textContent = [story.caption, story.views === null ? '' : `👁 ${story.views} dilihat`].filter(Boolean).join(' · ');
    try {
      const blob = await storyRequest(await token(), `/${story.id}/media`);
      if (mine !== turn) return;
      url = URL.createObjectURL(blob);
      const video = story.type === 'video';
      const media = Object.assign(document.createElement(video ? 'video' : 'img'), { src: url, className: 'story-media' });
      if (video) {
        Object.assign(media, { autoplay: true, playsInline: true });
        media.addEventListener('ended', () => move(1));
      } else timer = setTimeout(() => move(1), 5000);
      stage.replaceChildren(media);
      storyRequest(await token(), `/${story.id}/view`, 'POST').catch(() => {});
      story.viewed = true;
    } catch (error) {
      if (mine === turn) stage.textContent = error.message;
    }
  }
  function move(step) {
    index = Math.max(0, index + step);
    if (index >= group.stories.length) return finish();
    show();
  }

  stage.addEventListener('click', (e) => move(e.clientX < window.innerWidth / 3 ? -1 : 1));
  if (group.mine) {
    actions.append(button('Hapus story', async () => {
      try {
        await storyRequest(await token(), `/${group.stories[index].id}`, 'DELETE');
        finish();
      } catch { dialogs.alert('Gagal menghapus'); }
    }));
  }
  actions.append(button('Tutup', finish));
  open(bars, make('strong', '', group.name), stage, info, actions);
  release = clear;
  show();
}
