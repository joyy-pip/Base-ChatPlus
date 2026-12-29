import { expect, test } from 'vitest';
import { newMessages } from '../src/features/chats/newCard.js';

test('kartu pesan baru: jumlah belum dibaca, arsip tidak dihitung', () => {
  const chats = [{ id: 'a', unread: 2 }, { id: 'b', unread: 1 }, { id: 'c' }];
  expect(newMessages(chats, {})).toBe(3);
  expect(newMessages(chats, { a: { archived: true } })).toBe(1);
  expect(newMessages(null, {})).toBe(0);
});
