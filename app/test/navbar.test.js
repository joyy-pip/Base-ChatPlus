import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

test('tidak ada gaya .music polos yang mengenai tombol navbar', () => {
for (const file of ['src/design/tokens.css', 'src/design/komik.css']) {
expect(readFileSync(file, 'utf8')).not.toMatch(/(^|,[ \t]*)\.music(?=[ \t{>])/m);
}
});
