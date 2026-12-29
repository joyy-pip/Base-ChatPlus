import { expect, test } from 'vitest';
import { newerRelease } from './newer.js';

const url = 'https://github.com/joyy-pip/Base-ChatPlus/releases/download/v1.0.10/chatplus.apk';
const release = { tag_name: 'v1.0.10', assets: [{ name: 'chatplus.apk', browser_download_url: url }] };

test('lebih baru dibandingkan sebagai angka', () => {
expect(newerRelease(release, '9')).toEqual({ version: '1.0.10', url });
expect(newerRelease(release, '10')).toBeNull();
expect(newerRelease(release, '11')).toBeNull();
});
test('data aneh diabaikan', () => {
expect(newerRelease({ tag_name: 'debug-40', assets: release.assets }, '1')).toBeNull();
expect(newerRelease({ ...release, assets: [] }, '1')).toBeNull();
expect(newerRelease({ ...release, assets: [{ name: 'chatplus.apk', browser_download_url: 'https://jahat.example/x.apk' }] }, '1')).toBeNull();
});
