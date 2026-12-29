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

function hero(el, tagline) {
  el.classList.add('auth');
  const title = el.querySelector('h1');
  const panel = document.createElement('div');
  panel.className = 'auth-panel';
  panel.append(...[...el.children].filter((child) => child !== title));
  const head = document.createElement('div');
  head.className = 'auth-hero';
  head.innerHTML = '<span class="moon"></span><h1 class="logo">CHAT<span>PLUS</span></h1><p class="noir">MIND NOIR</p>';
  const line = document.createElement('p');
  line.textContent = tagline;
  head.append(line);
  el.replaceChildren(head, panel);
  return el;
}

export function authScreens({ onProfileCreated, profileName }) {
  return {
    onboarding: () => hero(screen('', button('Mulai', () => {
      localStorage.setItem('seenOnboarding', '1');
      navigate('login', { reset: true });
    })), 'Your Conversations, Connected.'),
    login: () => hero(form('', [['Email', 'email'], ['Kata sandi', 'password']], 'Masuk',
      async (email, password) => { await login(email, password); },
      [link('Buat akun baru', () => navigate('register')), link('Lupa kata sandi', () => navigate('reset'))]),
      'Your Conversations, Connected.'),
    register: () => hero(form('', [['Email', 'email'], ['Kata sandi (min. 8)', 'password']], 'Daftar',
      async (email, password) => { await register(email, password); }), 'Buat akun baru'),
    reset: () => hero(form('', [['Email', 'email']], 'Kirim tautan',
      async (email) => { await resetPassword(email); return 'Jika email terdaftar, tautan reset sudah dikirim.'; }),
      'Reset kata sandi'),
    profileSetup: () => form('Lengkapi profil', [['Username', 'text'], ['Nama tampilan', 'text']], 'Simpan',
      async (username, displayName) => {
        await createProfile(await currentUser().getIdToken(), { username, displayName });
        await onProfileCreated();
      },
      [link('Keluar', logout)]),
    home: () => screen(`Halo, ${profileName()}`, button('Keluar', logout)),
  };
}
