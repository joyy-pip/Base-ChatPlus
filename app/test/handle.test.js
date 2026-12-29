import { expect, test } from 'vitest';
import { handle } from '../src/features/profile/handle.js';

test('profil menampilkan @username, kosong kalau belum ada', () => {
  expect(handle({ username: 'raka' })).toBe('@raka');
  expect(handle({})).toBe('');
});
