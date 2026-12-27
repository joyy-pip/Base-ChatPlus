import { beforeEach, expect, test } from 'vitest';
import { back, current, navigate } from '../src/core/router.js';

beforeEach(() => navigate('splash', { reset: true }));

test('back kembali satu layar', () => {
  navigate('login');
  navigate('register');
  expect(back()).toBe(true);
  expect(current()).toBe('login');
});
test('reset menghapus riwayat', () => {
  navigate('login');
  navigate('home', { reset: true });
  expect(back()).toBe(false);
  expect(current()).toBe('home');
});
test('replace mengganti layar teratas', () => {
  navigate('login');
  navigate('register', { replace: true });
  back();
  expect(current()).toBe('splash');
});
