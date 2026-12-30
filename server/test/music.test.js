import { expect, test } from 'vitest';
import { createMusic } from '../src/services/music.js';

const ok = (items) => ({ ok: true, json: async () => ({ items }) });
const item = { id: { videoId: 'abc12345678' }, snippet: { title: 'A &amp; B', channelTitle: 'C', thumbnails: { medium: { url: 'u' } } } };

test('hasil cari dirapikan dan disimpan supaya kuota hemat', async () => {
  let calls = 0;
  const music = createMusic({ key: 'k', fetcher: async () => { calls += 1; return ok([item]); } });
  const first = await music.search('u', 'Santai');
  expect(first).toEqual([{ id: 'abc12345678', title: 'A & B', artist: 'C', thumb: 'u' }]);
  await music.search('v', '  santai ');
  expect(calls).toBe(1);
});

test('tanpa kunci ditolak, dan satu orang maksimal 10 pencarian baru per hari', async () => {
  const code = (p) => p.then(() => 'lolos', (e) => e.code);
  expect(await code(createMusic({ key: '' }).popular())).toBe('off');
  const music = createMusic({ key: 'k', fetcher: async () => ok([]) });
  for (let i = 0; i < 10; i++) await music.search('u', 'q' + i);
  expect(await code(music.search('u', 'lagi'))).toBe('quota');
});
