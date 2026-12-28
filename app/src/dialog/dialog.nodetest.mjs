import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDialogs } from './dialog.js';

function el(tag) {
return {
tag, children: [], className: '', textContent: '', value: '', attrs: {},
append(...c) { for (const x of c) { x.parent = this; this.children.push(x); } },
remove() { this.parent.children = this.parent.children.filter((x) => x !== this); },
setAttribute(k, v) { this.attrs[k] = v; },
focus() {},
};
}
function setup() {
const doc = { createElement: el, body: el('body') };
const find = (cls, n = doc.body) =>
n.className.split(' ').includes(cls) ? n
: n.children.map((c) => find(cls, c)).find(Boolean);
return { doc, find, d: createDialogs(doc) };
}

test('confirm: Ya = true, Batal = false', async () => {
const { d, find } = setup();
let p = d.confirm('Hapus?'); find('dlg-ok').onclick();
assert.equal(await p, true);
p = d.confirm('Hapus?'); find('dlg-cancel').onclick();
assert.equal(await p, false);
});

test('prompt: isi teks, Batal = null', async () => {
const { d, find } = setup();
let p = d.prompt('Nama?'); find('dlg-input').value = 'Budi'; find('dlg-ok').onclick();
assert.equal(await p, 'Budi');
p = d.prompt('Nama?'); find('dlg-cancel').onclick();
assert.equal(await p, null);
});

test('tombol Kembali menutup dialog sebagai Batal', async () => {
const { d, doc } = setup();
assert.equal(d.closeTop(), false);
const p = d.confirm('Keluar?');
assert.equal(d.closeTop(), true);
assert.equal(await p, false);
assert.equal(doc.body.children.length, 0);
});

test('dialog antre satu per satu', async () => {
const { d, doc, find } = setup();
const a = d.alert('satu');
const b = d.alert('dua');
assert.equal(doc.body.children.length, 1);
find('dlg-ok').onclick(); await a;
assert.equal(find('dlg-text').textContent, 'dua');
find('dlg-ok').onclick(); await b;
});

test('tindakan berbahaya memakai tombol merah penuh', () => {
const { d, find } = setup();
d.confirm('Blokir?', { danger: true });
assert.ok(find('dlg-danger'));
});
