import { expect, test } from 'vitest';
import { heroHtml } from '../src/features/auth/hero.js';

test('kepala layar masuk memakai tema komik dan maskot', () => {
  const html = heroHtml();
  expect(html).toContain('Chat<span>Plus</span>');
  expect(html).toContain('maskot-jempol.png');
  expect(html).toContain('alt="Maskot ChatPlus');
  expect(html).not.toContain('MIND NOIR');
});
