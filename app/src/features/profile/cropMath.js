// frame = sisi bingkai di layar; x,y = geseran gambar dari tengah (piksel layar)
const scaleOf = (w, h, frame, zoom) => (frame / Math.min(w, h)) * zoom;
const limit = (value, max) => Math.min(max, Math.max(-max, value)) || 0;

export function clampOffset(w, h, frame, zoom, x, y) {
  const s = scaleOf(w, h, frame, zoom);
  return { x: limit(x, (w * s - frame) / 2), y: limit(y, (h * s - frame) / 2) };
}

export function sourceRect(w, h, frame, zoom, x, y) {
  const s = scaleOf(w, h, frame, zoom);
  const o = clampOffset(w, h, frame, zoom, x, y);
  const size = frame / s;
  return { x: (w - size) / 2 - o.x / s, y: (h - size) / 2 - o.y / s, size };
}
