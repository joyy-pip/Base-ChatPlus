import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { get, ref, remove, set, update } from 'firebase/database';
import { afterAll, beforeAll, test } from 'vitest';

let env;
const node = (uid) => ref(env.authenticatedContext(uid).database(), 'calls/bob');
beforeAll(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-chatplus', database: { rules: readFileSync('database.rules.json', 'utf8') } });
  await env.withSecurityRulesDisabled((ctx) => set(ref(ctx.database(), 'friends/bob/alice'), true));
});
afterAll(() => env?.cleanup());

test('hanya penelepon dan penerima yang punya akses', async () => {
  await assertFails(set(node('alice'), { callerId: 'eve' }));
  await assertSucceeds(set(node('alice'), { callerId: 'alice', offer: 'x' }));
  await assertSucceeds(update(node('bob'), { answer: 'y' }));
  await assertFails(get(node('eve')));
  await assertFails(set(node('eve'), { callerId: 'eve' }));
  await assertSucceeds(remove(node('alice')));
});
