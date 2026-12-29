import { expect, test, vi } from 'vitest';
import { createPhotoCache } from './photoCache.js';

test('foto diunduh sekali lalu dipakai ulang', async () => {
  const load = vi.fn(async (uid) => `url-${uid}`);
  const cache = createPhotoCache(load);
  expect(cache.peek('a')).toBe(null);
  await Promise.all([cache.get('a'), cache.get('a')]);
  expect(load).toHaveBeenCalledTimes(1);
  expect(cache.peek('a')).toBe('url-a');
});

test('unduhan gagal boleh dicoba lagi', async () => {
  const load = vi.fn().mockRejectedValueOnce(new Error('putus')).mockResolvedValue('url');
  const cache = createPhotoCache(load);
  await expect(cache.get('a')).rejects.toThrow('putus');
  await expect(cache.get('a')).resolves.toBe('url');
});

test('forget memaksa unduh ulang', async () => {
  const load = vi.fn(async () => 'url');
  const cache = createPhotoCache(load);
  await cache.get('a');
  cache.forget('a');
  expect(cache.peek('a')).toBe(null);
  await cache.get('a');
  expect(load).toHaveBeenCalledTimes(2);
});
