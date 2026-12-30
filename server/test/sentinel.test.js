import { expect, test } from 'vitest';
import { createScanner } from '../src/services/scanner.js';

const reply = (status, stats) => ({ status, ok: status === 200, json: async () => ({ data: { attributes: { last_analysis_stats: stats } } }) });
const fails = async (p) => p.then(() => 'lolos', (e) => e.code);

test('tautan dikenal: hasil dihitung, lalu diambil dari cache', async () => {
  let calls = 0;
  const scan = createScanner({ key: 'k', fetcher: async () => { calls += 1; return reply(200, { malicious: 5, suspicious: 2, harmless: 80, undetected: 7 }); } });
  const first = await scan('u', 'http://contoh.example');
  expect(first).toEqual({ status: 'done', malicious: 5, suspicious: 2, total: 94 });
  await scan('u', 'http://contoh.example');
  expect(calls).toBe(1);
});

test('tautan baru dikirim untuk dianalisis', async () => {
  const methods = [];
  const scan = createScanner({ key: 'k', fetcher: async (url, o) => { methods.push(o.method ?? 'GET'); return reply(o.method === 'POST' ? 200 : 404); } });
  expect(await scan('u', 'https://baru.example/a')).toEqual({ status: 'pending' });
  expect(methods).toEqual(['GET', 'POST']);
});

test('ditolak: bukan http, tanpa kunci, dan melewati 4 panggilan per menit', async () => {
  const scan = createScanner({ key: 'k', fetcher: async () => reply(200, {}) });
  expect(await fails(scan('u', 'javascript:alert(1)'))).toBe('bad-url');
  expect(await fails(createScanner({ key: '' })('u', 'http://a.example'))).toBe('off');
  for (let i = 0; i < 4; i++) await scan('u', `http://a.example/${i}`);
  expect(await fails(scan('v', 'http://a.example/lagi'))).toBe('busy');
});
