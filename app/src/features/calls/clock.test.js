import { expect, test } from 'vitest';
import { elapsed } from './clock.js';

test('durasi panggilan dihitung dari waktu tersambung', () => {
  expect(elapsed(1000, 1000)).toBe('0:00');
  expect(elapsed(1000, 66500)).toBe('1:05');
});
