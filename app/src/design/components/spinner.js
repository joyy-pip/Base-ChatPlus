export function spinner() {
  const el = document.createElement('div');
  el.className = 'spinner';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-label', 'Memuat');
  return el;
}
