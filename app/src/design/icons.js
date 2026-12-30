const P = {
  flip: 'M4 12a8 8 0 0 1 14-5V3M20 12a8 8 0 0 1-14 5v4', cameraOff: 'M3 7h12v10H3zM15 11l6-4v10l-6-4M3 3l18 18',
  user: 'M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8M4 21c0-9 16-9 16 0', lock: 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3',
  block: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M6 6l12 12', palette: 'M12 3a9 9 0 1 0 0 18c3 0 0-5 4-5h5c1-8-4-13-9-13z',
  info: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 11v6M12 7h.01', exit: 'M10 4H4v16h6M14 8l4 4-4 4M18 12H9',
  menu: 'M4 6h16M4 12h16M4 18h16',
  eye: 'M2 12s4-7 10-7s10 7 10 7s-4 7-10 7s-10-7-10-7zM12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6',
  eyeOff: 'M3 3l18 18M10 5.2A10 10 0 0 1 22 12a17 17 0 0 1-3 3.6M6 6.6A17 17 0 0 0 2 12s4 7 10 7a10 10 0 0 0 4-.8',
  micOff: 'M3 3l18 18M9 9v2a3 3 0 0 0 4.5 2.6M15 10V5a3 3 0 0 0-6-.5M5 11a7 7 0 0 0 11 5.7M19 11a7 7 0 0 1-.5 2.6M12 18v3',
  phoneOff: 'M3 15c5-5 13-5 18 0l-3 3l-3-2v-3c-2-1-4-1-6 0v3l-3 2z',
  back: 'M15 5l-7 7l7 7', plus: 'M12 5v14M5 12h14', send: 'M4 12l16-8l-6 16l-3-6z',
  mic: 'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3',
  phone: 'M5 4h4l2 5l-3 2a12 12 0 0 0 5 5l2-3l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  video: 'M3 7h12v10H3zM15 11l6-4v10l-6-4', search: 'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14M16 16l5 5',
  chat: 'M4 5h16v11H9l-5 4z',
  group: 'M9 5a3 3 0 1 0 0 6a3 3 0 0 0 0-6M3 20a6 6 0 0 1 12 0M16 6a3 3 0 0 1 0 6M18 14a6 6 0 0 1 3 6',
  music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0a3 3 0 0 1 6 0M20 16a3 3 0 1 1-6 0a3 3 0 0 1 6 0',
  gear: 'M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  camera: 'M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7',
  image: 'M4 4h16v16H4zM4 16l5-5l5 5l3-3l3 3', file: 'M6 3h8l4 4v14H6zM14 3v4h4',
  once: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M11 9l2-1v8',
  live: 'M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18',
};
const svg = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[name]}"/></svg>`;

export function setIcon(el, name) { el.innerHTML = svg(name); return el; }

export function iconButton(name, label, onClick, className = 'icon-button') {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = className;
  el.setAttribute('aria-label', label);
  el.addEventListener('click', onClick);
  return setIcon(el, name);
}

export function tile(name, label, onClick) {
  const el = iconButton(name, label, onClick, 'tile');
  el.append(label);
  return el;
}
