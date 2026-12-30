import { expect, test } from 'vitest';
import { createArchiveLock } from '../src/features/chats/archiveLock.js';
import { arrange } from '../src/features/chats/arrange.js';

const memory = () => { const m = new Map(); return { m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };

test('kode disimpan sebagai hash, benar dibuka, salah ditolak', async () => {
  const store = memory();
  const lock = createArchiveLock(store);
  expect(lock.has('u')).toBe(false);
  await lock.set('u', '4821');
  expect([...store.m.values()].join()).not.toContain('4821');
  expect((await lock.check('u', '4821')).ok).toBe(true);
  expect((await lock.check('u', '1111')).ok).toBe(false);
  expect(lock.has('lain')).toBe(false);
});

test('lima kali salah harus menunggu 30 detik, lalu boleh lagi', async () => {
  let time = 1000;
  const lock = createArchiveLock(memory(), () => time);
  await lock.set('u', '4821');
  for (let i = 0; i < 5; i++) await lock.check('u', '0000');
  expect(await lock.check('u', '4821')).toEqual({ ok: false, wait: 30 });
  time += 30000;
  expect((await lock.check('u', '4821')).ok).toBe(true);
});

test('pencarian tidak membocorkan chat arsip saat terkunci', () => {
  const chats = [{ id: 'a' }, { id: 'b' }];
  const prefs = { b: { archived: true } };
  expect(arrange(chats, prefs, { searching: true, locked: true }).visible).toHaveLength(1);
  expect(arrange(chats, prefs, { archivedView: true, locked: true }).visible).toHaveLength(1);
});
