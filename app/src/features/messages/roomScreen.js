import { dialogs } from '../../dialog/index.js';
import { back, navigate } from '../../core/router.js';
import { button } from '../../design/components/button.js';
import { currentUser } from '../auth/authService.js';
import { markRead, sendMessage, watchMember, watchMessages } from './messageService.js';

let chat = null;
export function openRoom(next) { chat = next; navigate('room'); }

import { setTyping, watchPresence, watchTyping } from '../../services/presence.js';
import { presenceLabel } from '../../services/presenceLabel.js';
import { photoElement, uploadPhotoMessage } from './photo.js';
import { fileSize, openFile, safeName } from './file.js';
import { pauseVoices, startRecording, voiceElement } from './voice.js';
import { liveElement, pauseLive } from './live.js';
import { startCall } from '../calls/call.js';
import { onceElement } from './once.js';
import { closeSheet, onLongPress, showActions, showAttach, showPhoto } from './actions.js';
import { iconButton, setIcon } from '../../design/icons.js';
import { roomMenu } from './roomMenu.js';
import { createMessageSearch } from './search.js';
import { syncChildren } from './syncChildren.js';
import { messageStatus } from './status.js';

const ticks = { pending: '🕓', sent: '✓', delivered: '✓✓', read: '✓✓' };
const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
const clock = (stamp) => stamp?.toDate().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) ?? '';

export function roomScreens() {
  return {
    room: () => {
      const { id, name } = chat;
      const { uid } = currentUser();
      const el = make('section', 'room');
      const header = make('header', 'room-head');
      const title = make('div', 'room-title');
      const subtitle = make('small', '');
      title.append(make('h1', '', name), subtitle);
      const partner = id.split('_').find((x) => x !== uid);
      header.append(iconButton('back', 'Kembali', back), title,
        iconButton('search', 'Cari di chat', () => search.open()),
iconButton('phone', 'Telepon', () => startCall(uid, partner, name, false)),
        iconButton('video', 'Video call', () => startCall(uid, partner, name, true)),
        button('⋮', () => roomMenu(el, partner)));
      header.lastElementChild.className = 'icon-button';
      let status = null;
      let typing = false;
      let idle = null;
      const label = () => { subtitle.textContent = presenceLabel(status, typing); };
      const stopStatus = watchPresence(partner, (value) => { status = value; label(); });
      const stopTyping = watchTyping(id, partner, (value) => { typing = value; label(); });
      const quiet = () => {
        if (idle === null) return;
        clearTimeout(idle);
        idle = null;
        setTyping(id, uid, false);
      };
      const list = make('div', 'messages', 'Memuat...');
      const field = Object.assign(document.createElement('input'), { placeholder: 'Tulis pesan', maxLength: 4000 });
      let replyTo = null;
      const replyText = make('span', 'quote');
      const replyBar = make('div', 'reply-bar');
      const setReply = (m) => {
        replyTo = m ? { text: m.text.slice(0, 100), senderId: m.senderId } : null;
        replyText.textContent = replyTo?.text ?? '';
        replyBar.classList.toggle('open', Boolean(m));
        if (m) field.focus();
      };
      replyBar.append(replyText, button('×', () => setReply(null)));
      const send = () => {
        const text = field.value.trim();
        if (!text) return;
        field.value = '';
        setIcon(action, 'mic');
        quiet();
        sendMessage(id, uid, text, replyTo).catch(() => dialogs.alert('Pesan gagal dikirim'));
        setReply(null);
      };
      field.addEventListener('input', () => {
        if (!field.value) return quiet();
        if (idle === null) setTyping(id, uid, true);
        clearTimeout(idle);
        idle = setTimeout(quiet, 3000);
      });
      field.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
      const footer = make('footer', 'composer');
      const attach = iconButton('plus', 'Lampiran', () => showAttach(el, async (file, kind) => {
        const isDocument = kind === true;
        const once = kind === 'once';
        const live = kind === 'live';
        attach.disabled = true;
        try {
          const mediaId = await uploadPhotoMessage(id, isDocument ? file.slice(0, file.size, 'application/octet-stream') : file, (p) => { attach.textContent = p + '%'; }, once);
          const name = isDocument ? safeName(file.name) : null;
          sendMessage(id, uid, name ? '📄 ' + name : once ? '1️⃣ Foto sekali lihat' : live ? '✨ Foto live' : '📷 Foto', null, { id: mediaId, ...(once && { once }), ...(live && { live }), ...(name && { name, size: file.size }) }).catch(() => dialogs.alert('Pesan gagal dikirim'));
        } catch (error) {
          dialogs.alert(error.message);
        } finally {
          attach.disabled = false;
          setIcon(attach, 'plus');
        }
      }));
      let cancelVoice = () => {};
      const sendVoice = async (blob, duration) => {
        try {
          const mediaId = await uploadPhotoMessage(id, blob, () => {});
          await sendMessage(id, uid, '🎤 Voice note', null, { id: mediaId, duration });
        } catch {
          dialogs.alert('Voice note gagal dikirim');
        }
      };
      const action = iconButton('mic', 'Kirim atau rekam', async () => {
        if (field.value.trim()) return send();
        action.disabled = true;
        try {
          cancelVoice = await startRecording(footer, sendVoice);
          if (!el.isConnected) cancelVoice();
        } catch {
          dialogs.alert('Mikrofon tidak bisa dipakai. Cek izin aplikasi.');
        } finally {
          action.disabled = false;
        }
      });
      field.addEventListener('input', () => { setIcon(action, field.value.trim() ? 'send' : 'mic'); });
      action.addEventListener('pointerdown', (e) => e.preventDefault());
      footer.append(attach, field, action);
      el.append(header, list, replyBar, footer);
let shown = [];
const search = createMessageSearch({ header, getMessages: () => shown, getItem: (mid) => built.get(mid)?.item });

      let count = 30;
      const built = new Map();
      let stop = () => {};
      let lastSeen = '';
      let older = false;
      let other = null;
      const paint = () => {
        for (const { m, tick } of marks) {
          const state = messageStatus(m, other);
          tick.textContent = ticks[state];
          tick.className = 'tick ' + state;
        }
      };
      let marks = [];
      const stopMember = watchMember(id, id.split('_').find((x) => x !== uid), (data) => { other = data; paint(); });
      const load = () => {
        stop();
        stop = watchMessages(id, count, (messages) => {
          const fromBottom = list.scrollHeight - list.scrollTop;
          const atBottom = fromBottom - list.clientHeight < 80;
          const last = messages.at(-1);
          const isNew = last && last.id !== lastSeen;
          marks = [];
          const items = messages.map((m) => {
            const sig = JSON.stringify([m.text, Boolean(m.deletedAt), m.reactions ?? null, m.pending, Boolean(m.openedAt), m.createdAt?.seconds, m.id === last.id]);
            const hit = built.get(m.id);
            if (hit?.sig === sig) {
              if (hit.mark) marks.push(hit.mark);
              return hit.item;
            }
            const item = make('div', m.senderId === uid ? 'bubble mine' : 'bubble');
            if (m.replyTo && !m.deletedAt) item.append(make('span', 'quote', m.replyTo.text));
            if (m.type === 'image' && !m.deletedAt) {
              const img = photoElement(id, m.media.id);
              img.addEventListener('click', () => { if (img.src) showPhoto(el, img.src); });
              item.append(img);
            } else if (m.type === 'live' && !m.deletedAt) {
              item.append(liveElement(id, m.media));
            } else if (m.type === 'once' && !m.deletedAt) {
              item.append(onceElement(el, id, m, m.senderId === uid));
            } else if (m.type === 'audio' && !m.deletedAt) {
              item.append(voiceElement(id, m.media));
            } else if (m.type === 'file' && !m.deletedAt) {
              const card = make('span', 'file-card', m.text);
              card.append(make('small', '', fileSize(m.media.size) + ' · ketuk untuk membuka'));
              card.addEventListener('click', () => openFile(id, m.media).catch(() => dialogs.alert('Gagal membuka berkas')));
              item.append(card);
            } else {
              item.append(make('span', 'msg-text', m.deletedAt ? '🚫 Pesan dihapus' : m.text));
            }
            const marksLine = Object.values(m.reactions ?? {}).join(' ');
            if (marksLine && !m.deletedAt) item.append(make('span', 'reaction-line', marksLine));
            if (!m.deletedAt) {
              onLongPress(item, () => showActions({ anchor: item, host: el, chatId: id, uid, message: m, isLast: m.id === last.id, onReply: setReply }));
            }
            const meta = make('small', '', clock(m.createdAt));
            if (m.senderId === uid) {
              const tick = make('span', 'tick');
              meta.append(tick);
              marks.push({ m, tick });
            }
            item.append(meta);
            built.set(m.id, { sig, item, mark: m.senderId === uid ? marks.at(-1) : null });
            return item;
          });
          if (messages.length >= count) {
            items.unshift(button('Pesan lama', () => { count += 30; older = true; load(); }));
          }
          syncChildren(list, items.length ? items : [make('p', '', 'Belum ada pesan')]);
          if (older) list.scrollTop = list.scrollHeight - fromBottom;
          else if (atBottom || (isNew && last.senderId === uid)) list.scrollTop = list.scrollHeight;
          older = false;
          paint();
shown = messages;
search.refresh();
          if (isNew && document.visibilityState === 'visible') {
            lastSeen = last.id;
            markRead(id, uid);
          }
        }, () => { list.textContent = 'Gagal memuat pesan'; });
      };
      const seen = () => { if (document.visibilityState === 'visible' && lastSeen) markRead(id, uid); };
      document.addEventListener('visibilitychange', seen);
      el.cleanup = () => {
        quiet();
        closeSheet();
        cancelVoice();
        pauseVoices();
        pauseLive();
        stop(); stopMember(); stopStatus(); stopTyping();
        document.removeEventListener('visibilitychange', seen);
      };
      load();
      return el;
    },
  };
}
