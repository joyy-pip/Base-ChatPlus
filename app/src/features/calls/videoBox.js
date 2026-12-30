const limit = (v, min, max) => Math.min(max, Math.max(min, v));

export function clampBox({ x, y, width }, screenW, screenH) {
  const w = limit(width, 90, Math.round(screenW * 0.6));
  const height = w * 4 / 3;
  return { x: limit(x, 8, screenW - w - 8), y: limit(y, 8, screenH - height - 8), width: w };
}

// satu jari menggeser, dua jari mengubah ukuran
export function makeMovable(el) {
  const fingers = new Map();
  const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
  el.addEventListener('pointermove', (e) => {
    const last = fingers.get(e.pointerId);
    if (!last) return;
    const before = fingers.size === 2 ? spread() : 0;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const now = el.getBoundingClientRect();
    let box = { x: now.left, y: now.top, width: now.width };
    if (before) box.width *= spread() / before;
    else box = { ...box, x: box.x + e.clientX - last.x, y: box.y + e.clientY - last.y };
    box = clampBox(box, window.innerWidth, window.innerHeight);
    Object.assign(el.style, { left: box.x + 'px', top: box.y + 'px', right: 'auto', width: box.width + 'px' });
  });
  for (const name of ['pointerup', 'pointercancel']) el.addEventListener(name, (e) => fingers.delete(e.pointerId));
}
