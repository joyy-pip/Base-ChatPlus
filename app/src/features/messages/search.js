import { button } from '../../design/components/button.js';
import { findMatches, splitText } from './searchText.js';

let active = () => false;
export const closeSearch = () => active();

export function createMessageSearch({ header, getMessages, getItem }) {
const bar = Object.assign(document.createElement('header'), { className: 'room-head search-bar' });
const field = Object.assign(document.createElement('input'), { placeholder: 'Cari pesan', type: 'search' });
const counter = document.createElement('small');
let matches = [];
let index = 0;
let open = false;

function highlight(query) {
for (const m of getMessages()) {
const item = getItem(m.id);
const span = item?.querySelector('.msg-text');
if (!span || m.deletedAt) continue;
span.replaceChildren(...splitText(m.text, query).map((p) => (p.hit
? Object.assign(document.createElement('mark'), { textContent: p.text })
: document.createTextNode(p.text))));
item.classList.toggle('search-current', open && m.id === matches[index]);
}
}

function update(scroll) {
const query = open ? field.value : '';
const current = matches[index];
matches = findMatches(getMessages(), query);
index = Math.max(0, matches.indexOf(current));
counter.textContent = !query.trim() ? '' : matches.length ? (index + 1) + ' dari ' + matches.length : 'Tidak ada';
up.disabled = index >= matches.length - 1;
down.disabled = index === 0;
highlight(query);
if (scroll && matches.length) getItem(matches[index])?.scrollIntoView({ block: 'center' });
}

const move = (step) => {
const next = index + step;
if (next < 0 || next >= matches.length) return;
index = next;
update(true);
};
const up = button('↑', () => move(1));
const down = button('↓', () => move(-1));
const close = () => {
if (!open || !bar.isConnected) return false;
open = false;
update(false);
field.value = '';
matches = [];
bar.replaceWith(header);
return true;
};
const exit = button('×', close);
for (const b of [up, down, exit]) b.className = 'icon-button';
bar.append(field, counter, up, down, exit);
field.addEventListener('input', () => { matches = []; index = 0; update(true); });

return {
open() {
open = true;
active = close;
header.replaceWith(bar);
update(false);
field.focus();
},
refresh() { if (open) update(false); },
};
}
