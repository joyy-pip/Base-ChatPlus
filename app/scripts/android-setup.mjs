import { readFileSync, writeFileSync } from 'node:fs';

const path = 'android/app/src/main/AndroidManifest.xml';
let xml = readFileSync(path, 'utf8');
for (const name of ['RECORD_AUDIO', 'MODIFY_AUDIO_SETTINGS']) {
  const line = `<uses-permission android:name="android.permission.${name}" />`;
  if (!xml.includes(line)) xml = xml.replace('</manifest>', `    ${line}\n</manifest>`);
}
writeFileSync(path, xml);
