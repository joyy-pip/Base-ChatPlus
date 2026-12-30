import { App } from '@capacitor/app';
import { dialogs } from '../../dialog/index.js';
import { newerRelease } from './newer.js';

const LATEST = 'https://api.github.com/repos/joyy-pip/Base-ChatPlus/releases/latest';

export async function checkUpdate() {
try {
const { build } = await App.getInfo();
const response = await fetch(LATEST, { signal: AbortSignal.timeout(8000) });
if (!response.ok) return;
const update = newerRelease(await response.json(), build);
if (!update) return;
if (await dialogs.confirm('Versi ' + update.version + ' sudah tersedia.', { okText: 'Perbarui', cancelText: 'Nanti saja', image: '/maskot-jempol.png' })) {
window.open(update.url, '_blank');
}
} catch (error) {
console.warn('Cek versi dilewati:', error.message);
}
}
