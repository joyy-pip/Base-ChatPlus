const BASE = 'https://github.com/joyy-pip/Base-ChatPlus/releases/download/';

export function newerRelease(release, currentBuild) {
const match = /^v(\d+\.\d+\.(\d+))$/.exec(release?.tag_name ?? '');
if (!match || !(Number(match[2]) > Number(currentBuild))) return null;
const url = release.assets?.find((a) => a.name === 'chatplus.apk')?.browser_download_url;
return url?.startsWith(BASE) ? { version: match[1], url } : null;
}
