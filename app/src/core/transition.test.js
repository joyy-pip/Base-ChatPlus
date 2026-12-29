import { expect, test } from 'vitest';
import { back, navigate, onChange } from './router.js';

test('arah animasi sesuai cara berpindah', () => {
  const seen = [];
  onChange((name, direction) => seen.push(direction));
  navigate('splash', { reset: true });
  navigate('home');
  navigate('room');
  back();
  navigate('profile', { replace: true });
  expect(seen).toEqual(['fade', 'forward', 'forward', 'back', 'fade']);
});
