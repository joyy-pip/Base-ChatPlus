import { expect, test } from 'vitest';
import { verdict } from '../src/features/sentinel/verdict.js';

test('kesimpulan tidak pernah menjanjikan aman', () => {
  expect(verdict({ status: 'done', malicious: 5, suspicious: 0, total: 94 }).title).toBe('Berbahaya, jangan dibuka');
  expect(verdict({ status: 'done', malicious: 0, suspicious: 2, total: 94 }).title).toBe('Mencurigakan, hati-hati');
  expect(verdict({ status: 'done', malicious: 0, suspicious: 0, total: 94 }).title).toBe('Tidak terdeteksi berbahaya');
  expect(verdict({ status: 'done', malicious: 0, suspicious: 0, total: 0 }).title).toBe('Belum ada hasil');
  expect(verdict({ status: 'pending' }).title).toBe('Belum ada hasil');
});
