export function createPhotoCache(load) {
  const pending = new Map();
  const ready = new Map();
  return {
    peek: (uid) => ready.get(uid) ?? null,
    get(uid) {
      if (!pending.has(uid)) {
        const request = load(uid).then((url) => {
          if (pending.get(uid) === request) ready.set(uid, url);
          return url;
        }, (error) => {
          if (pending.get(uid) === request) pending.delete(uid);
          throw error;
        });
        pending.set(uid, request);
      }
      return pending.get(uid);
    },
    forget(uid) {
      pending.delete(uid);
      ready.delete(uid);
    },
  };
}
