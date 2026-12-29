export function setActive(tabs, chosen) {
  for (const tab of tabs) tab.classList.toggle('active', tab === chosen);
}

export function createSidebar(doc, host, items) {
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
    art.className = 'drawer-art';
    const img = doc.createElement('img');
    img.src = '/maskot-halo.png';
    img.alt = 'Maskot ChatPlus melambaikan tangan';
    art.append(img);
    panel.append(art);
    for (const [label, run] of items) {
      const item = doc.createElement('button');
      item.type = 'button';
      item.className = 'drawer-item';
      item.textContent = label;
      item.addEventListener('click', () => { close(); run(); });
      panel.append(item);
    }
    overlay.append(panel);
    host.append(overlay);
  };
  return { open, close };
}
