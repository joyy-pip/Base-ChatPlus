import { expect, test } from 'vitest';
import { presenceLabel } from '../src/services/presenceLabel.js';

test('mengetik didahulukan', () => expect(presenceLabel({ state: 'online' }, true)).toBe('sedang mengetik...'));
test('online', () => expect(presenceLabel({ state: 'online' }, false)).toBe('online'));
test('terakhir dilihat', () => expect(presenceLabel({ state: 'offline', lastSeen: 0 }, false)).toContain('terakhir dilihat'));
test('tanpa data', () => expect(presenceLabel(null, false)).toBe(''));
