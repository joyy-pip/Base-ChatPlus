import { expect, test } from 'vitest';
import { back, current, navigate } from '../src/core/router.js';
import { applySession, authMessage, startRoute } from '../src/features/auth/session.js';

const user = { uid: 'a' };
test.each([
  [{ user: null, seenOnboarding: false }, 'onboarding'],
  [{ user: null, seenOnboarding: true }, 'login'],
  [{ user, profile: null }, 'profileSetup'],
  [{ user, profile: { username: 'a' } }, 'home'],
])('rute awal %o', (state, route) => expect(startRoute(state)).toBe(route));

test('keluar menghapus riwayat', () => {
  navigate('home', { reset: true });
  applySession({ user: null, seenOnboarding: true });
  expect(current()).toBe('login');
  expect(back()).toBe(false);
});
test('galat login diterjemahkan', () => {
  expect(authMessage({ code: 'auth/invalid-credential' })).toBe('Email atau kata sandi salah');
});
