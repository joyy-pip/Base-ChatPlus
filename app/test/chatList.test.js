import { expect, test } from 'vitest';
import { filterChats } from '../src/features/chats/filterChats.js';

const chats = [{ name: 'Budi' }, { name: 'Sari' }];
test('tidak peka huruf besar', () => expect(filterChats(chats, 'bUd')).toEqual([chats[0]]));
test('kueri kosong mengembalikan semua', () => expect(filterChats(chats, '  ')).toEqual(chats));
