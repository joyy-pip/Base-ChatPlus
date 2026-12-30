import { expect, test } from 'vitest';
import { openGuarded } from '../src/features/chats/guard.js';

const run = async (isArchived, locked) => {
  const log = [];
  await openGuarded({ id: 'c' }, { isArchived, locked: () => locked, ask: () => log.push('kode'), open: () => log.push('buka') });
  return log;
};

test('notifikasi chat arsip meminta kode dulu', async () => {
  expect(await run(async () => true, true)).toEqual(['kode']);
  expect(await run(async () => false, true)).toEqual(['buka']);
  expect(await run(async () => true, false)).toEqual(['buka']);
});

test('kalau status arsip gagal dibaca, chat tidak dibuka', async () => {
  expect(await run(async () => { throw new Error('offline'); }, true)).toEqual([]);
});
