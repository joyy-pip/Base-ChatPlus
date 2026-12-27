import { expect, test } from 'vitest';
import { splashHtml } from '../src/features/splash/splash.js';

test('splash menampilkan nama dan tagline', () => {
  expect(splashHtml()).toContain('CHATPLUS');
  expect(splashHtml()).toContain('Your Conversations, Connected.');
});
