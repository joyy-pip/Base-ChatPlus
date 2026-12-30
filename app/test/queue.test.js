import { expect, test } from 'vitest';
import { step } from '../src/features/music/queue.js';

test('antrean maju, mundur, dan berputar', () => {
  expect(step(3, 2, 1)).toBe(0);
  expect(step(3, 0, -1)).toBe(2);
  expect(step(0, 0, 1)).toBe(-1);
});
