import { expect, test } from 'vitest';
import { createMusicMenu } from '../src/features/chats/musicMenu.js';

const el = (tag) => ({ tag, children: [], on: {}, style: {},
  append(...c) { for (const x of c) { x.parent = this; this.children.push(x); } },
  addEventListener(n, f) { this.on[n] = f; }, setAttribute() {},
  remove() { this.parent.children = this.parent.children.filter((x) => x !== this); } });

test('tombol musik membuka tiga pilihan, ketuk lagi menutup', () => {
  const host = el('section');
  let chosen = '';
  const menu = createMusicMenu({ createElement: el }, host, (name) => { chosen = name; });
  menu.toggle();
  const items = host.children[0].children;
  expect(items.map((b) => b.textContent)).toEqual(['Musik', 'Sentinel', 'Live']);
  items[1].on.click();
  expect(chosen).toBe('Sentinel');
  expect(host.children).toHaveLength(0);
  menu.toggle();
  menu.toggle();
  expect(menu.close()).toBe(false);
});
