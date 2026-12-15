/**
 * Short-TTL cache for the `user -> household` mapping.
 *
 * `requireAuth` runs on every authenticated request, and each lookup used to
 * cost a database round-trip before the actual query even started. The mapping
 * only changes when a user joins or leaves a household, so a 60s TTL trades a
 * bounded staleness window for ~1 less round-trip per request.
 */

const TTL_MS = 60_000;

const cache = new Map<string, { householdId: string; expiresAt: number }>();

export function getCachedHousehold(userId: string): string | null {
  const entry = cache.get(userId);
  if (!entry) {
    return null;
  }
  if (entry.expiresAt < Date.now()) {
    cache.delete(userId);
    return null;
  }
  return entry.householdId;
}

export function setCachedHousehold(userId: string, householdId: string): void {
  cache.set(userId, { householdId, expiresAt: Date.now() + TTL_MS });
}