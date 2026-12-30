import { dialogs } from '../../dialog/index.js';
import { navigate } from '../../core/router.js';
import { button } from '../../design/components/button.js';
import { input } from '../../design/components/input.js';
import { createProfile } from '../../services/api.js';
import { currentUser, logout } from '../auth/authService.js';
import { form, link, screen } from '../auth/screens.js';
import { openLock } from '../chats/lockScreen.js';
import { openCrop } from './cropper.js';
import { handle } from './handle.js';
import { checkPhoto, photoUrl, saveProfile, uploadPhoto } from './profileService.js';

function photoPicker() {
  const picker = input('Foto profil (opsional)', 'file');
  picker.field.accept = 'image/jpeg,image/png,image/webp';
  picker.field.addEventListener('change', async () => {
    const file = picker.field.files[0];
    if (!file) return;
    const cropped = await openCrop(file);
    if (!cropped) { picker.field.value = ''; return; }
    const data = new DataTransfer();
    data.items.add(cropped);
    picker.field.files = data.files;
    picker.field.dispatchEvent(new Event('cropped'));
  });
  return picker;
}

export function profileScreens({ getProfile, onProfileCreated }) {
  let notice = '';
  return {
    profileSetup: () => {
      const picker = photoPicker();
      const progress = document.createElement('p');
      const el = form('Lengkapi profil', [['Username', 'text'], ['Nama tampilan', 'text']], 'Simpan',
        async (username, displayName) => {
          const file = picker.field.files[0];
          if (file) checkPhoto(file);
          const user = currentUser();
          await createProfile(await user.getIdToken(), { username, displayName });
          if (file) {
            try {
              await uploadPhoto(user.uid, file, (p) => { progress.textContent = `Mengunggah ${p}%`; });
            } catch {
              dialogs.alert('Foto gagal diunggah. Coba lagi di menu Profil.');
            }
          }
          await onProfileCreated();
        },
        [link('Keluar', logout)]);
      el.classList.add('profile');
      el.querySelector('.note').before(picker.el, progress);
      return el;
    },
    home: () => {
      const note = document.createElement('p');
      note.textContent = notice;
      notice = '';
      return screen(`Halo, ${getProfile().displayName}`, note,
        button('+ Chat baru', () => navigate('newChat')), button('Profil', () => navigate('profile')), link('Keluar', logout));
    },
    profile: () => {
      const data = getProfile();
      const { uid } = currentUser();
      const avatar = document.createElement('img');
      avatar.className = 'avatar';
      avatar.alt = 'Foto profil';
      const show = (path) => photoUrl(path).then((url) => { avatar.src = url; }).catch(() => {});
      if (data.photoPath) show(data.photoPath);
      const picker = photoPicker();
      const progress = document.createElement('p');
      const el = form('Profil', [['Nama tampilan', 'text'], ['About', 'text']], 'Simpan',
        async (displayName, about) => {
          if (!displayName || displayName.length > 50) throw new Error('Nama tampilan 1-50 karakter');
          await saveProfile(uid, { displayName, about });
          Object.assign(data, { displayName, about });
          const file = picker.field.files[0];
          if (file) {
            data.photoPath = await uploadPhoto(uid, file, (p) => { progress.textContent = `Mengunggah ${p}%`; });
            await show(data.photoPath);
          }
          return 'Profil disimpan';
        },
        [link('Keluar', logout)]);
      const [name, about] = el.querySelectorAll('input');
      name.value = data.displayName;
      about.value = data.about ?? '';
      about.maxLength = 139;
      el.classList.add('profile', 'full');
      const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
      if (!avatar.src) avatar.src = '/maskot-jempol.png';
      const camera = make('label', 'camera', '📷');
      picker.field.setAttribute('aria-label', 'Ganti foto profil');
      camera.append(picker.field);
      picker.field.addEventListener('cropped', () => {
        const file = picker.field.files[0];
        if (!file) return;
        avatar.src = URL.createObjectURL(file);
        progress.textContent = 'Ketuk Simpan untuk memakai foto ini';
      });
      const wrap = make('div', 'photo-wrap');
      wrap.append(avatar, camera);
      const rows = make('div', 'rows');
      for (const label of ['Kode arsip', 'Kontak diblokir', 'Notifikasi']) {
        const row = make('button', '');
        row.type = 'button';
        const ready = label === 'Kode arsip';
        row.append(make('span', '', label), make('small', '', ready ? '›' : 'segera'));
        row.addEventListener('click', () => (ready
          ? openLock(() => dialogs.alert('Kode arsip tersimpan'), { change: true })
          : dialogs.alert(label + ': segera hadir')));
        rows.append(row);
      }
      el.querySelector('h1').after(make('div', 'banner'), wrap, make('p', 'handle', handle(data)));
      el.querySelector('.note').before(progress, rows);
      return el;
    },
  };
}
