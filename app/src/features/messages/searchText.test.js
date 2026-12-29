import { expect, test } from 'vitest';
import { findMatches, splitText } from './searchText.js';

const messages = [
{ id: '1', type: 'text', text: 'Halo Budi' },
{ id: '2', type: 'image', text: 'halo' },
{ id: '3', type: 'text', text: 'halo', deletedAt: 1 },
{ id: '4', type: 'text', text: 'HALO juga (ya)' },
];

test('hanya pesan teks, terbaru dulu', () => {
expect(findMatches(messages, 'halo')).toEqual(['4', '1']);
expect(findMatches(messages, '  ')).toEqual([]);
});
test('tanda baca dicari apa adanya', () => {
expect(findMatches(messages, '(ya)')).toEqual(['4']);
expect(findMatches(messages, '.*')).toEqual([]);
});
test('kata cocok dipisah untuk disorot', () => {
expect(splitText('a Halo b', 'halo')).toEqual([{ text: 'a ', hit: false }, { text: 'Halo', hit: true }, { text: ' b', hit: false }]);
});
