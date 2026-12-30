export function createDialogs(doc) {
const queue = [];
let active = null;

function make(tag, className, text) {
const node = doc.createElement(tag);
node.className = className;
if (text !== undefined) node.textContent = text;
return node;
}

function show() {
if (active || !queue.length) return;
const { type, message, danger, value, okText, cancelText, image, resolve } = queue.shift();
const overlay = make('div', 'dlg-overlay');
const box = make('div', 'dlg-box');
box.setAttribute('role', 'dialog');
box.setAttribute('aria-modal', 'true');
if (image) {
const art = make('img', 'dlg-art');
art.src = image;
art.alt = '';
box.append(art);
}
box.append(make('p', 'dlg-text', message));

let input;
if (type === 'prompt') {
input = make('input', 'dlg-input');
input.value = value;
box.append(input);
}

const close = (ok) => {
const result = type === 'prompt' ? (ok ? input.value : null)
: type === 'confirm' ? ok : undefined;
overlay.remove();
active = null;
resolve(result);
show();
};

const actions = make('div', 'dlg-actions');
if (type !== 'alert') {
const cancel = make('button', 'dlg-cancel', cancelText ?? 'Batal');
cancel.onclick = () => close(false);
actions.append(cancel);
}
const ok = make('button', danger ? 'dlg-ok dlg-danger' : 'dlg-ok',
okText ?? (type === 'confirm' ? 'Ya' : 'OK'));
ok.onclick = () => close(true);
actions.append(ok);

box.append(actions);
overlay.append(box);
doc.body.append(overlay);
active = close;
(input || ok).focus();
}

const open = (type, message, { danger = false, value = '', okText, cancelText, image } = {}) =>
new Promise((resolve) => {
queue.push({ type, message, danger, value, okText, cancelText, image, resolve });
show();
});

return {
alert: (message, options) => open('alert', message, options),
confirm: (message, options) => open('confirm', message, options),
prompt: (message, options) => open('prompt', message, options),
closeTop() {
if (!active) return false;
active(false);
return true;
},
};
}
