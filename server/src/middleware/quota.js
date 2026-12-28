export function uploadQuota(maxBytes = 300 * 1024 * 1024) {
  const used = new Map();
  return (req, res, next) => {
    const day = new Date().toISOString().slice(0, 10);
    const key = `${req.uid}:${day}`;
    const total = (used.get(key) ?? 0) + Number(req.headers['content-length'] ?? 0);
    if (total > maxBytes) return res.status(429).json({ error: { code: 'quota', message: 'Batas unggahan harian tercapai' } });
    used.set(key, total);
    next();
  };
}
