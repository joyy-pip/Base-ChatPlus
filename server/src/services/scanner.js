// Cek tautan lewat VirusTotal. Batas gratis (4/menit, 500/hari) berlaku untuk seluruh aplikasi.
const API = 'https://www.virustotal.com/api/v3/urls';
const fail = (status, code, message) => Object.assign(new Error(message), { status, code });

export function createScanner({ key, fetcher = fetch, now = Date.now }) {
  const cache = new Map();
  let minute = [];
  let day = '';
  let today = 0;
  const perUser = new Map();

  const spend = () => {
    const date = new Date(now()).toISOString().slice(0, 10);
    if (date !== day) { day = date; today = 0; perUser.clear(); }
    minute = minute.filter((t) => now() - t < 60000);
    if (minute.length >= 4 || today >= 500) throw fail(429, 'busy', 'Sentinel sedang penuh, coba lagi nanti');
    minute.push(now());
    today += 1;
  };
  const call = async (url, options = {}) => {
    spend();
    try {
      return await fetcher(url, { ...options, headers: { 'x-apikey': key, ...options.headers }, signal: AbortSignal.timeout(15000) });
    } catch {
      throw fail(502, 'upstream', 'VirusTotal tidak bisa dihubungi');
    }
  };

  return async (uid, input) => {
    if (!key) throw fail(503, 'off', 'Sentinel belum diaktifkan di server');
    let link;
    try { link = new URL(String(input).trim()); } catch { link = null; }
    if (!link || !['http:', 'https:'].includes(link.protocol) || link.href.length > 2000 || link.username || link.password) {
      throw fail(400, 'bad-url', 'Tautan tidak valid. Awali dengan http:// atau https://');
    }
    const hit = cache.get(link.href);
    if (hit && now() - hit.at < 3600000) return hit.result;
    const used = perUser.get(`${uid}:${new Date(now()).toISOString().slice(0, 10)}`) ?? 0;
    if (used >= 20) throw fail(429, 'quota', 'Batas 20 pemeriksaan per hari tercapai');
    const found = await call(`${API}/${Buffer.from(link.href).toString('base64url')}`);
    perUser.set(`${uid}:${day}`, used + 1);
    if (found.status === 404) {
      const sent = await call(API, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ url: link.href }).toString() });
      if (!sent.ok) throw fail(502, 'upstream', 'VirusTotal menolak permintaan');
      return { status: 'pending' };
    }
    if (!found.ok) throw fail(502, 'upstream', 'VirusTotal menolak permintaan');
    const stats = (await found.json()).data?.attributes?.last_analysis_stats ?? {};
    const total = Object.values(stats).reduce((a, b) => a + b, 0);
    if (!total) return { status: 'pending' };
    const result = { status: 'done', malicious: stats.malicious ?? 0, suspicious: stats.suspicious ?? 0, total };
    if (cache.size > 500) cache.clear();
    cache.set(link.href, { at: now(), result });
    return result;
  };
}
