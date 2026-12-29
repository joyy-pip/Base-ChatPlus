import { expect, test } from 'vitest';
import { createSidebar, setActive } from '../src/features/chats/sidebar.js';

const el = (tag) => ({ tag, children: [], on: {}, className: '', textContent: '',
  append(...c) { for (const x of c) { x.parent = this; this.children.push(x); } },
  addEventListener(n, f) { this.on[n] = f; }, setAttribute() {},
  remove() { this.parent.children = this.parent.children.filter((x) => x !== this); } });
const doc = { createElement: el };

test('sidebar: menu dijalankan lalu sidebar tertutup', () => {
  const host = el('section');
  let opened = 0;
  const side = createSidebar(doc, host, [['Profil saya', () => { opened += 1; }]]);
  side.open();
  side.open();
  expect(host.children).toHaveLength(1);
  host.children[0].children[0].children[1].on.click();
  expect(opened).toBe(1);
  expect(host.children).toHaveLength(0);
});

test('sidebar: close memberi tahu apakah tadi terbuka', () => {
  const side = createSidebar(doc, el('section'), []);
  expect(side.close()).toBe(false);
  side.open();
  expect(side.close()).toBe(true);
});

test('navbar: hanya tab yang dipilih yang aktif', () => {
  const tab = () => { const s = new Set(); return { s, classList: { toggle: (c, v) => (v ? s.add(c) : s.delete(c)) } }; };
  const tabs = [tab(), tab()];
  setActive(tabs, tabs[0]);
  setActive(tabs, tabs[1]);
  expect(tabs[0].s.has('active')).toBe(false);
  expect(tabs[1].s.has('active')).toBe(true);
});
