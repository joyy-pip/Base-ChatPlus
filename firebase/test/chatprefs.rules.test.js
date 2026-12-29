import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { afterAll, beforeAll, test } from 'vitest';

let env;
beforeAll(async () => {
env = await initializeTestEnvironment({ projectId: 'demo-chatplus', firestore: { rules: readFileSync('firestore.rules', 'utf8') } });
});
afterAll(() => env.cleanup());

const ref = (who) => doc(env.authenticatedContext(who).firestore(), 'users/prefowner/chatPrefs/c1');

test('pemilik boleh, orang lain tidak', async () => {
await assertSucceeds(setDoc(ref('prefowner'), { muted: true }));
await assertSucceeds(getDoc(ref('prefowner')));
await assertFails(getDoc(ref('orang')));
await assertFails(setDoc(ref('orang'), { muted: false }));
});
test('isi sembarangan ditolak', async () => {
await assertFails(setDoc(ref('prefowner'), { muted: 'ya' }));
await assertFails(setDoc(ref('prefowner'), { lain: true }));
});
