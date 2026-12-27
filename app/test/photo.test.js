import { expect, test } from 'vitest';
import { validatePhoto } from '../src/features/profile/validatePhoto.js';

const MB = 1024 * 1024;
test('tolak pdf', () => expect(validatePhoto({ type: 'application/pdf', size: 10 }).reason).toBe('type'));
test('tolak lebih dari 10 MB', () => expect(validatePhoto({ type: 'image/png', size: 10 * MB + 1 }).reason).toBe('size'));
test('terima tepat 10 MB', () => expect(validatePhoto({ type: 'image/webp', size: 10 * MB }).ok).toBe(true));
