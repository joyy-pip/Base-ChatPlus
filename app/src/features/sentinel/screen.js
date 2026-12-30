import { checkLink } from '../../services/api.js';
import { currentUser } from '../auth/authService.js';
import { verdict } from './verdict.js';

let current = null;
export const closeSentinel = () => {
  if (!current) return false;
  current.remove();
  current = null;
  return true;
};

export function openSentinel() {
  closeSentinel();
  const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
  const el = make('div', 'sentinel');
  const back = make('button', 'sentinel-back', '‹ Kembali');
  back.type = 'button';
  back.addEventListener('click', closeSentinel);
  const field = Object.assign(make('input', ''), { type: 'url', placeholder: 'Tempel tautan di sini', maxLength: 2000 });
  field.setAttribute('aria-label', 'Tautan yang diperiksa');
  const run = make('button', 'sentinel-run', 'Periksa tautan');
  run.type = 'button';
  const out = make('div', 'sentinel-result');
  out.hidden = true;
  out.setAttribute('aria-live', 'polite');
  run.addEventListener('click', async () => {
    if (!field.value.trim()) return field.focus();
    run.disabled = true;
    out.hidden = false;
    out.replaceChildren(make('p', '', 'Memeriksa…'));
    try {
      const result = await checkLink(await currentUser().getIdToken(), field.value.trim());
      const v = verdict(result);
      out.className = 'sentinel-result ' + v.level;
      out.replaceChildren(make('strong', '', result.status === 'done' ? `${result.malicious} / ${result.total}` : '…'), make('h2', '', v.title), make('p', '', v.note));
    } catch (error) {
      out.className = 'sentinel-result';
      out.replaceChildren(make('p', '', error.message));
    } finally {
      run.disabled = false;
    }
  });
  el.append(back, make('h1', '', 'Sentinel'), make('p', '', 'Periksa tautan sebelum kamu membukanya.'), field, run, out,
    make('small', '', 'Tautan dikirim ke VirusTotal. Jangan tempel tautan yang berisi data pribadi.'));
  document.body.append(el);
  current = el;
}
