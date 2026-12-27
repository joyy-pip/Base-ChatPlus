export function requireAuth(verifyToken) {
  return async (req, res, next) => {
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    try {
      if (scheme !== 'Bearer' || !token) throw new Error('missing');
      req.uid = (await verifyToken(token)).uid;
    } catch {
      return res.status(401).json({ error: { code: 'unauthorized', message: 'Silakan login kembali' } });
    }
    next();
  };
}
