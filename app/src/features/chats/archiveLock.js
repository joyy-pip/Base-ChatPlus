// Kunci layar untuk arsip. Bukan enkripsi: pesan tetap tersimpan seperti biasa.
const key = (uid) => 'archive-lock:' + uid;
const hex = (bytes) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');

async function hash(code, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100000 }, base, 256));
}

export function createArchiveLock(storage, now = Date.now) {
  const read = (uid) => JSON.parse(storage.getItem(key(uid)) ?? 'null');
  const write = (uid, data) => storage.setItem(key(uid), JSON.stringify(data));
  return {
    has: (uid) => Boolean(read(uid)),
    clear: (uid) => storage.removeItem(key(uid)),
    async set(uid, code) {
      if (!/^\d{4}$/.test(code)) throw new Error('Kode harus 4 angka');
      const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
      write(uid, { salt, hash: await hash(code, salt), fails: 0, until: 0 });
    },
    async check(uid, code) {
      const data = read(uid);
      if (!data) return { ok: false, wait: 0 };
      if (now() < data.until) return { ok: false, wait: Math.ceil((data.until - now()) / 1000) };
      const ok = (await hash(code, data.salt)) === data.hash;
      data.fails = ok ? 0 : data.fails + 1;
      if (data.fails >= 5) { data.fails = 0; data.until = now() + 30000; }
      write(uid, data);
      return { ok, wait: 0 };
    },
  };
}
