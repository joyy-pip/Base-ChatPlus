import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { ref, set } from 'firebase/database';
import { afterAll, beforeAll, test } from 'vitest';

let env;
const db = (uid) => env.authenticatedContext(uid).database();
beforeAll(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-chatplus', database: { rules: readFileSync('database.rules.json', 'utf8') } });
});
afterAll(() => env?.cleanup());

test('hanya menulis status sendiri', async () => {
  await assertSucceeds(set(ref(db('alice'), 'status/alice'), { state: 'online' }));
  await assertFails(set(ref(db('alice'), 'status/bob'), { state: 'online' }));
});
test('bukan anggota tidak bisa menulis mengetik', async () => {
  await assertSucceeds(set(ref(db('alice'), 'typing/alice_bob/alice'), true));
  await assertFails(set(ref(db('eve'), 'typing/alice_bob/eve'), true));
});
