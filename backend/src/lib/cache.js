// A small in-memory cache with a time limit per entry and a size cap (oldest entries go first).
// Concurrent misses for the same key share one database call. Errors are never cached.
export function createCache({ ttlMs, maxEntries = 500 }) {
  const entries = new Map();

  function get(key, load) {
    const hit = entries.get(key);
    if (hit && hit.expiresAt > Date.now()) {
      // Re-insert so the Map's order stays "least recently used first".
      entries.delete(key);
      entries.set(key, hit);
      return hit.value;
    }
    const value = load();
    entries.set(key, { value, expiresAt: Date.now() + ttlMs });
    Promise.resolve(value).catch(() => entries.delete(key));
    while (entries.size > maxEntries) entries.delete(entries.keys().next().value);
    return value;
  }

  return {
    get,
    invalidate: (key) => entries.delete(key),
    clear: () => entries.clear(),
    get size() {
      return entries.size;
    },
  };
}
