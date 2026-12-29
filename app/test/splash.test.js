import { expect, test } from 'vitest';
import { splashHtml } from '../src/features/splash/splash.js';

test('splash menampilkan nama, tagline, dan maskot bertema komik', () => {
  expect(splashHtml()).toContain('Chat<span>Plus</span>');
  expect(splashHtml()).toContain('Your Conversations, Connected.');
  expect(splashHtml()).toContain('maskot-halo.png');
});
