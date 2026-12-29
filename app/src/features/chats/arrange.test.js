import { expect, test } from 'vitest';
import { arrange } from './arrange.js';

const chats = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
const ids = (r) => r.visible.map((c) => c.id);

test('yang disematkan naik, urutan lain tetap', () => {
expect(ids(arrange(chats, { c: { pinned: true } }))).toEqual(['c', 'a', 'b']);
});
test('arsip tersembunyi dan dihitung', () => {
const r = arrange(chats, { b: { archived: true } });
expect(ids(r)).toEqual(['a', 'c']);
expect(r.archivedCount).toBe(1);
});
test('tampilan arsip dan pencarian', () => {
const prefs = { b: { archived: true } };
expect(ids(arrange(chats, prefs, { archivedView: true }))).toEqual(['b']);
expect(ids(arrange(chats, prefs, { searching: true }))).toEqual(['a', 'b', 'c']);
});
