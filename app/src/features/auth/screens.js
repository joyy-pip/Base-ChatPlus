import { navigate } from '../../core/router.js';
import { button } from '../../design/components/button.js';
import { input } from '../../design/components/input.js';
import { createProfile } from '../../services/api.js';
import { currentUser, login, logout, register, resetPassword } from './authService.js';
import { authMessage } from './session.js';

export function screen(title, ...children) {
  const el = document.createElement('section');
  el.className = 'screen';
  const h = document.createElement('h1');
  h.textContent = title;
  el.append(h, ...children);
  return el;
}

export function link(label, onClick) {
  const el = button(label, onClick);
  el.classList.add('link');
  return el;
}

export function form(title, specs, label, action, extra = []) {
  const fields = specs.map(([text, type]) => input(text, type));
  const note = document.createElement('p');
  note.className = 'note';
  note.setAttribute('role', 'alert');
  const submit = button(label, async () => {
    submit.disabled = true;
    note.textContent = '';
    try {
      note.textContent = (await action(...fields.map((f) => f.field.value.trim()))) ?? '';
    } catch (error) {
      note.textContent = authMessage(error);
    } finally {
      submit.disabled = false;
    }
  });
  return screen(title, ...fields.map((f) => f.el), note, submit, ...extra);
}

export function authScreens({ onProfileCreated, profileName }) {
  return {
    onboarding: () => screen('Selamat datang di CHATPLUS', button('Mulai', () => {
      localStorage.setItem('seenOnboarding', '1');
      navigate('login', { reset: true });
    })),
    login: () => form('CHATPLUS', [['Email', 'email'], ['Kata sandi', 'password']], 'Masuk',
      async (email, password) => { await login(email, password); },
      [link('Buat akun baru', () => navigate('register')), link('Lupa kata sandi', () => navigate('reset'))]),
    register: () => form('Daftar', [['Email', 'email'], ['Kata sandi (min. 8)', 'password']], 'Daftar',
      async (email, password) => { await register(email, password); }),
    reset: () => form('Reset kata sandi', [['Email', 'email']], 'Kirim tautan',
      async (email) => { await resetPassword(email); return 'Jika email terdaftar, tautan reset sudah dikirim.'; }),
    profileSetup: () => form('Lengkapi profil', [['Username', 'text'], ['Nama tampilan', 'text']], 'Simpan',
      async (username, displayName) => {
        await createProfile(await currentUser().getIdToken(), { username, displayName });
        await onProfileCreated();
      },
      [link('Keluar', logout)]),
    home: () => screen(`Halo, ${profileName()}`, button('Keluar', logout)),
  };
}
