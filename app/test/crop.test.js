import { expect, test } from 'vitest';
import { clampOffset, sourceRect } from '../src/features/profile/cropMath.js';
import { shouldRefresh } from '../src/features/chats/pull.js';

test('potong foto: hasil selalu persegi dan tidak keluar gambar', () => {
  expect(sourceRect(800, 600, 300, 1, 0, 0)).toEqual({ x: 100, y: 0, size: 600 });
  expect(sourceRect(800, 600, 300, 2, 0, 0)).toEqual({ x: 250, y: 150, size: 300 });
  expect(clampOffset(800, 600, 300, 1, 999, 999)).toEqual({ x: 50, y: 0 });
});

test('tarik untuk memuat ulang hanya dari paling atas dan cukup jauh', () => {
  expect(shouldRefresh(0, 120)).toBe(true);
  expect(shouldRefresh(0, 40)).toBe(false);
  expect(shouldRefresh(200, 120)).toBe(false);
});
