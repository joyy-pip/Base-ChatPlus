import { setIcon } from '../../design/icons.js';

export function setActive(tabs, chosen) {
  for (const tab of tabs) tab.classList.toggle('active', tab === chosen);
}

export function createSidebar(doc, host, items, decorate = () => {}) {
  let overlay = null;
  const close = () => {
    if (!overlay) return false;
    overlay.remove();
    overlay = null;
    return true;
  };
  const open = () => {
    if (overlay) return;
    overlay = doc.createElement('div');
    overlay.className = 'drawer';
    overlay.addEventListener('click', (e) => { if (e?.target === overlay) close(); });
    const panel = doc.createElement('nav');
    panel.className = 'drawer-panel';
    panel.setAttribute('aria-label', 'Menu');
    const art = doc.createElement('div');
    art.className = 'drawer-head';
    decorate(art);
    panel.append(art);
    for (const [label, run, icon, color] of items) {
      const item = doc.createElement('button');
      item.type = 'button';
      item.className = 'drawer-item';
      item.textContent = label;
      if (icon) {
        const chip = doc.createElement('i');
        chip.style.background = color;
        item.prepend(setIcon(chip, icon));
      }
      item.addEventListener('click', () => { close(); run(); });
      panel.append(item);
    }
    overlay.append(panel);
    host.append(overlay);
  };
  return { open, close };
}
