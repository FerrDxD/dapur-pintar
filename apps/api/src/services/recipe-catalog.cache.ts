/**
 * In-memory TTL cache for the global recipe catalog.
 * Recipes only change through the seeder, so a short TTL keeps
 * `/recipes/*` off the database for the vast majority of requests.
 */

export type CacheEntry<T> = { value: T; expiresAt: number };

const DEFAULT_TTL_MS = 60_000;

const cache = new Map<string, CacheEntry<unknown>>();

export function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) {
    return null;
  }
  if (entry.expiresAt < Date.now()) {
    cache.delete(key);
    return null;
  }
  return entry.value as T;
}

export function setCached<T>(key: string, value: T, ttlMs = DEFAULT_TTL_MS): void {
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

export function clearCatalogCache(keyPrefix = "recipes"): void {
  for (const key of cache.keys()) {
    if (key.startsWith(keyPrefix)) {
      cache.delete(key);
    }
  }
}