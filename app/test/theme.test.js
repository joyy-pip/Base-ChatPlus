import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

test('tidak ada lagi warna atau huruf tema Mind Noir', () => {
  const css = ['tokens', 'motion', 'komik'].map((n) => readFileSync(new URL(`../src/design/${n}.css`, import.meta.url), 'utf8')).join();
  for (const old of ['Mind Noir', 'Cormorant', '#E11D3F', '#FF2D55', '#4A0713', '#1C1216', '#120B0E', '#1A0A0F', '#0B0709', 'rgba(11,7,9', 'rgba(10,7,9']) {
    expect(css).not.toContain(old);
  }
});
