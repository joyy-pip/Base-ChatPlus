// YouTube Data API v3. Batas bawaan pencarian 100 per hari untuk seluruh aplikasi.
const API = 'https://www.googleapis.com/youtube/v3';
const fail = (status, code, message) => Object.assign(new Error(message), { status, code });
const plain = (s = '') => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

export function createMusic({ key, fetcher = fetch, now = Date.now }) {
  const cache = new Map();
  const used = new Map();

  async function load(name, path, params, life) {
    if (!key) throw fail(503, 'off', 'Musik belum diaktifkan di server');
    const hit = cache.get(name);
    if (hit && now() - hit.at < life) return hit.list;
    let res;
    try {
      res = await fetcher(`${API}/${path}?${new URLSearchParams({ part: 'snippet', maxResults: '20', key, ...params })}`, { signal: AbortSignal.timeout(15000) });
    } catch {
      throw fail(502, 'upstream', 'YouTube tidak bisa dihubungi');
    }
    if (!res.ok) throw fail(429, 'busy', 'Kuota YouTube habis atau permintaan ditolak');
    const list = ((await res.json()).items ?? []).map((i) => ({
      id: i.id?.videoId ?? i.id, title: plain(i.snippet.title), artist: plain(i.snippet.channelTitle), thumb: i.snippet.thumbnails?.medium?.url ?? '',
    }));
    if (cache.size > 300) cache.clear();
    cache.set(name, { at: now(), list });
    return list;
  }

  return {
    popular: () => load('popular', 'videos', { chart: 'mostPopular', videoCategoryId: '10', regionCode: 'ID' }, 3600000),
    async search(uid, input) {
      const q = String(input ?? '').trim().toLowerCase().slice(0, 80);
      if (!q) throw fail(400, 'bad-request', 'Isi kata pencarian');
      const name = 'q:' + q;
      if (!cache.has(name)) {
        const who = `${uid}:${new Date(now()).toISOString().slice(0, 10)}`;
        if ((used.get(who) ?? 0) >= 10) throw fail(429, 'quota', 'Batas 10 pencarian baru per hari tercapai');
        used.set(who, (used.get(who) ?? 0) + 1);
      }
      return load(name, 'search', { q, type: 'video', videoCategoryId: '10', videoEmbeddable: 'true', safeSearch: 'moderate', regionCode: 'ID' }, 86400000);
    },
  };
}
