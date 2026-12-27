const fail = (message) => Object.assign(new Error(message), { status: 400, code: 'invalid-input' });

export function parseProfile(body) {
  const username = typeof body?.username === 'string' ? body.username.toLowerCase() : '';
  const displayName = typeof body?.displayName === 'string' ? body.displayName.trim() : '';
  if (!/^[a-z0-9_]{3,20}$/.test(username)) throw fail('Username 3-20 karakter: huruf, angka, atau _');
  if (displayName.length < 1 || displayName.length > 50) throw fail('Nama tampilan 1-50 karakter');
  return { username, displayName };
}
