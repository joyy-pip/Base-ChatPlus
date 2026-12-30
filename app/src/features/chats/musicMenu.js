let openMenu = null;
export const closeMusicMenu = () => openMenu?.() ?? false;

export function createMusicMenu(doc, host, choose) {
  let overlay = null;
  const close = () => {
    if (!overlay) return false;
    overlay.remove();
    overlay = null;
    return true;
  };
  const toggle = () => {
    if (close()) return;
    overlay = doc.createElement('div');
    overlay.className = 'music-menu';
    overlay.addEventListener('click', (e) => { if (e?.target === overlay) close(); });
    for (const name of ['Musik', 'Sentinel', 'Live']) {
      const b = doc.createElement('button');
      b.type = 'button';
      b.textContent = name;
      b.addEventListener('click', () => { close(); choose(name); });
      overlay.append(b);
    }
    host.append(overlay);
    openMenu = close;
  };
  return { toggle, close };
}
