import { confirmPassword, currentUser } from '../auth/authService.js';
import { createArchiveLock } from './archiveLock.js';

let current = null;
export const closeLock = () => {
  if (!current) return false;
  current.remove();
  current = null;
  return true;
};
export const archiveLocked = () => createArchiveLock(localStorage).has(currentUser().uid);

// change: true = ganti kode (kode lama ditanya dulu)
export function openLock(onDone, { change = false } = {}) {
  closeLock();
  const lock = createArchiveLock(localStorage);
  const { uid } = currentUser();
  const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
  const tap = (className, text, run) => {
    const b = make('button', className, text);
    b.type = 'button';
    b.addEventListener('click', run);
    return b;
  };
  const el = make('div', 'lock');
  const title = make('h1', '', 'Chat diarsipkan');
  const info = make('p', 'lock-info');
  const dots = make('div', 'lock-dots');
  const pad = make('div', 'lock-pad');
  let step = lock.has(uid) ? 'enter' : 'create';
  let code = '';
  let first = '';
  let busy = false;
  const texts = { enter: change ? 'Masukkan kode lama' : 'Masukkan kode arsipmu', create: 'Buat kode baru (4 angka)', repeat: 'Ulangi kode tadi' };
  const draw = (message) => {
    info.textContent = message ?? texts[step];
    dots.replaceChildren(...[0, 1, 2, 3].map((i) => make('i', i < code.length ? 'on' : '')));
  };
  const finish = () => { closeLock(); onDone(); };
  const submit = async () => {
    const typed = code;
    code = '';
    if (step === 'create') { first = typed; step = 'repeat'; return draw(); }
    if (step === 'repeat') {
      if (typed !== first) { step = 'create'; return draw('Kode tidak sama. Buat lagi.'); }
      await lock.set(uid, typed);
      return finish();
    }
    const { ok, wait } = await lock.check(uid, typed);
    if (!ok) return draw(wait ? `Terlalu sering salah. Tunggu ${wait} detik.` : 'Kode salah');
    if (change) { step = 'create'; return draw(); }
    return finish();
  };
  const press = async (n) => {
    if (busy || code.length >= 4) return;
    code += n;
    draw();
    if (code.length < 4) return;
    busy = true;
    try { await submit(); } catch { draw('Gagal memproses kode'); } finally { busy = false; }
  };
  for (const n of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0']) pad.append(n ? tap('lock-key', n, () => press(n)) : make('span', ''));
  pad.append(tap('lock-text', 'Hapus', () => { code = code.slice(0, -1); draw(); }));
  const forgot = make('div', 'lock-forgot');
  const password = Object.assign(make('input', ''), { type: 'password', placeholder: 'Kata sandi akun' });
  password.setAttribute('aria-label', 'Kata sandi akun');
  const reset = tap('lock-key wide', 'Atur ulang kode', async () => {
    reset.disabled = true;
    try {
      await confirmPassword(password.value);
      lock.clear(uid);
      step = 'create';
      code = '';
      forgot.hidden = true;
      draw();
    } catch {
      draw('Kata sandi salah atau tidak ada internet');
    } finally {
      reset.disabled = false;
    }
  });
  forgot.append(password, reset);
  forgot.hidden = true;
  el.append(title, info, dots, pad, tap('lock-text', 'Lupa kode?', () => { forgot.hidden = !forgot.hidden; }), forgot, tap('lock-text', 'Batal', closeLock));
  draw();
  document.body.append(el);
  current = el;
}
