export function button(label, onClick) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'button';
  el.textContent = label;
  el.addEventListener('click', onClick);
  return el;
}
