import { iconButton, setIcon } from '../icons.js';

export function input(label, type = 'text') {
  const el = document.createElement('label');
  el.className = 'field';
  const field = document.createElement('input');
  field.type = type;
  if (type !== 'password') {
    el.append(label, field);
    return { el, field };
  }
  const box = document.createElement('span');
  box.className = 'field-box';
  const eye = iconButton('eye', 'Lihat kata sandi', () => {
    const show = field.type === 'password';
    field.type = show ? 'text' : 'password';
    setIcon(eye, show ? 'eyeOff' : 'eye');
    eye.setAttribute('aria-label', show ? 'Sembunyikan kata sandi' : 'Lihat kata sandi');
  }, 'eye');
  box.append(field, eye);
  el.append(label, box);
  return { el, field };
}
