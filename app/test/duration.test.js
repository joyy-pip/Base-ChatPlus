import { expect, test } from 'vitest';
import { formatDuration } from '../src/features/messages/duration.js';

test('format menit dan detik', () => {
  expect(formatDuration(5)).toBe('0:05');
  expect(formatDuration(65.9)).toBe('1:05');
});
