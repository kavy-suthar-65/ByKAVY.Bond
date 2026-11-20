/**
 * Lightweight in-memory TTL cache for public read endpoints.
 * Eliminates repeated round-trips to remote Supabase on hot paths.
 */

const store = new Map();

const DEFAULT_TTL_MS = 60 * 1000; // 60 seconds

export function getCache(key) {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }
  return entry.value;
}

export function setCache(key, value, ttlMs = DEFAULT_TTL_MS) {
  store.set(key, {
    value,
    expiresAt: Date.now() + ttlMs,
  });
}

export function invalidateCache(prefix = '') {
  if (!prefix) {
    store.clear();
    return;
  }
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) {
      store.delete(key);
    }
  }
}

/**
 * Helper to wrap an async fetcher with in-memory TTL cache + request coalescing.
 */
const inFlight = new Map();

export async function cached(key, ttlMs, fetcher) {
  const hit = getCache(key);
  if (hit !== null) return hit;

  if (inFlight.has(key)) {
    return inFlight.get(key);
  }

  const promise = Promise.resolve()
    .then(fetcher)
    .then((data) => {
      setCache(key, data, ttlMs);
      inFlight.delete(key);
      return data;
    })
    .catch((err) => {
      inFlight.delete(key);
      throw err;
    });

  inFlight.set(key, promise);
  return promise;
}
