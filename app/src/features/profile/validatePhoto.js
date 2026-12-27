export function validatePhoto({ type, size }) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(type)) return { ok: false, reason: 'type' };
  if (size > 10 * 1024 * 1024) return { ok: false, reason: 'size' };
  return { ok: true };
}
