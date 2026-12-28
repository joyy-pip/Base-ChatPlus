import { expect, test } from 'vitest';
import { messageStatus } from '../src/features/messages/status.js';

const at = (ms) => ({ toMillis: () => ms });
const msg = { createdAt: at(100), pending: false };
test('tertunda', () => expect(messageStatus({ ...msg, pending: true }, { lastReadAt: at(200) })).toBe('pending'));
test('terkirim', () => expect(messageStatus(msg, { lastDeliveredAt: at(50), lastReadAt: null })).toBe('sent'));
test('sampai', () => expect(messageStatus(msg, { lastDeliveredAt: at(100), lastReadAt: at(50) })).toBe('delivered'));
test('dibaca', () => expect(messageStatus(msg, { lastReadAt: at(150) })).toBe('read'));
