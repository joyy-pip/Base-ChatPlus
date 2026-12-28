import { expect, test, vi } from 'vitest';

vi.mock('../src/features/auth/authService.js', () => ({ currentUser: () => null }));
vi.mock('../src/services/api.js', () => ({ fetchMedia: () => null }));
const { fileSize, safeName } = await import('../src/features/messages/file.js');

test('nama berkas dibersihkan', () => expect(safeName('../a/b:c.pdf')).toBe('__a_b_c.pdf'));
test('ukuran terbaca', () => {
  expect(fileSize(2048)).toBe('2 KB');
  expect(fileSize(3 * 1048576)).toBe('3.0 MB');
});
