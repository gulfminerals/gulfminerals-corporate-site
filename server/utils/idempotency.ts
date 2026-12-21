/**
 * In-memory Idempotency-Key cache with TTL.
 * Note: Multi-instance production deployments should replace this with a shared store (e.g. Redis).
 */

interface CacheEntry<T> {
  result: T;
  expiresAt: number;
}

export class IdempotencyStore<T> {
  private readonly map = new Map<string, CacheEntry<T>>();
  private readonly ttlMs: number;

  constructor(ttlMs = 24 * 60 * 60 * 1000) {
    this.ttlMs = ttlMs;
  }

  get(key: string): T | undefined {
    const entry = this.map.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.map.delete(key);
      return undefined;
    }
    return entry.result;
  }

  set(key: string, result: T): void {
    this.pruneExpired();
    this.map.set(key, {
      result,
      expiresAt: Date.now() + this.ttlMs,
    });
  }

  private pruneExpired(): void {
    if (this.map.size < 2000) return;
    const now = Date.now();
    for (const [k, v] of this.map.entries()) {
      if (now > v.expiresAt) {
        this.map.delete(k);
      }
    }
  }
}
