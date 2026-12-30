import { expect, test } from 'vitest';
import { clampBox } from '../src/features/calls/videoBox.js';

test('video kecil tidak keluar layar dan ukurannya dibatasi', () => {
  expect(clampBox({ x: -50, y: 9999, width: 120 }, 360, 760)).toEqual({ x: 8, y: 592, width: 120 });
  expect(clampBox({ x: 0, y: 0, width: 999 }, 360, 760).width).toBe(216);
  expect(clampBox({ x: 0, y: 0, width: 10 }, 360, 760).width).toBe(90);
});
