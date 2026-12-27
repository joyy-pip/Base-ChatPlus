import { navigate } from '../../core/router.js';

export function startRoute({ user, profile, seenOnboarding }) {
  if (!user) return seenOnboarding ? 'login' : 'onboarding';
  return profile ? 'home' : 'profileSetup';
}

export function applySession(state) {
  navigate(startRoute(state), { reset: true });
}

const messages = {
  'auth/invalid-credential': 'Email atau kata sandi salah',
  'auth/invalid-email': 'Format email tidak valid',
  'auth/email-already-in-use': 'Email sudah terdaftar',
  'auth/weak-password': 'Kata sandi minimal 8 karakter',
  'auth/too-many-requests': 'Terlalu banyak percobaan, coba lagi nanti',
  'auth/network-request-failed': 'Periksa koneksi internet Anda',
};
export function authMessage(error) {
  return messages[error.code] ?? (error.code ? 'Terjadi kesalahan, coba lagi' : error.message);
}
