import { clampOffset, sourceRect } from './cropMath.js';

let cancel = null;
export const closeCrop = () => (cancel ? (cancel(), true) : false);

export function openCrop(file) {
  closeCrop();
  return new Promise((resolve) => {
    const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
    const el = make('div', 'crop');
    const frame = make('div', 'crop-frame');
    const img = make('img', '');
    img.alt = 'Foto yang dipotong';
    img.draggable = false;
    const url = URL.createObjectURL(file);
    let zoom = 1;
    let pos = { x: 0, y: 0 };
    const done = (result) => { cancel = null; el.remove(); URL.revokeObjectURL(url); resolve(result); };
    cancel = () => done(null);
    const side = () => frame.clientWidth;
    const draw = () => {
      const s = (side() / Math.min(img.naturalWidth, img.naturalHeight)) * zoom;
      pos = clampOffset(img.naturalWidth, img.naturalHeight, side(), zoom, pos.x, pos.y);
      img.style.width = img.naturalWidth * s + 'px';
      img.style.transform = `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))`;
    };
    const slider = Object.assign(make('input', ''), { type: 'range', min: 1, max: 4, step: 0.01, value: 1 });
    slider.setAttribute('aria-label', 'Perbesar foto');
    slider.addEventListener('input', () => { zoom = Number(slider.value); draw(); });
    const fingers = new Map();
    const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    frame.addEventListener('pointerdown', (e) => { frame.setPointerCapture(e.pointerId); fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
    frame.addEventListener('pointermove', (e) => {
      const last = fingers.get(e.pointerId);
      if (!last) return;
      const before = fingers.size === 2 ? spread() : 0;
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (before) {
        zoom = Math.min(4, Math.max(1, zoom * (spread() / before)));
        slider.value = zoom;
      } else {
        pos = { x: pos.x + e.clientX - last.x, y: pos.y + e.clientY - last.y };
      }
      draw();
    });
    for (const name of ['pointerup', 'pointercancel']) frame.addEventListener(name, (e) => fingers.delete(e.pointerId));
    const use = make('button', 'crop-use', 'Pakai foto');
    use.type = 'button';
    use.disabled = true;
    use.addEventListener('click', () => {
      const r = sourceRect(img.naturalWidth, img.naturalHeight, side(), zoom, pos.x, pos.y);
      const canvas = Object.assign(document.createElement('canvas'), { width: 720, height: 720 });
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, 720, 720);
      ctx.drawImage(img, r.x, r.y, r.size, r.size, 0, 0, 720, 720);
      canvas.toBlob((blob) => done(blob && new File([blob], 'foto.jpg', { type: 'image/jpeg' })), 'image/jpeg', 0.9);
    });
    const back = make('button', '', 'Batal');
    back.type = 'button';
    back.addEventListener('click', () => done(null));
    img.addEventListener('load', () => { use.disabled = false; draw(); });
    img.addEventListener('error', () => done(null));
    frame.append(img, make('span', 'crop-ring'));
    const actions = make('div', 'crop-actions');
    actions.append(back, use);
    el.append(make('h1', '', 'Atur foto profil'), frame, make('p', '', 'Geser untuk memindah, cubit untuk zoom'), slider, actions);
    document.body.append(el);
    img.src = url;
  });
}
