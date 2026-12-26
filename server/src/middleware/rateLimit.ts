export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Sliding-window in-memory rate limiter (e.g. 5 messages per 10 seconds per user).
 */
export class SlidingWindowRateLimiter {
  private hits = new Map<string, number[]>();

  constructor(
    private readonly maxRequests: number,
    private readonly windowMs: number
  ) {}

  check(key: string, now = Date.now()): RateLimitResult {
    const res = this.peek(key, now);
    if (!res.allowed) return res;
    this.record(key, now);
    return {
      allowed: true,
      remaining: Math.max(0, res.remaining - 1),
      retryAfterSeconds: 0
    };
  }

  peek(key: string, now = Date.now()): RateLimitResult {
    const cutoff = now - this.windowMs;
    const prev = (this.hits.get(key) || []).filter((ts) => ts > cutoff);
    this.hits.set(key, prev);

    if (prev.length >= this.maxRequests) {
      const oldest = prev[0];
      const retryAfterMs = Math.max(100, oldest + this.windowMs - now);
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.ceil(retryAfterMs / 1000)
      };
    }

    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - prev.length),
      retryAfterSeconds: 0
    };
  }

  record(key: string, now = Date.now()): void {
    const cutoff = now - this.windowMs;
    const prev = (this.hits.get(key) || []).filter((ts) => ts > cutoff);
    prev.push(now);
    this.hits.set(key, prev);
  }

  cleanup(now = Date.now()): void {
    const cutoff = now - this.windowMs;
    for (const [key, list] of this.hits.entries()) {
      const kept = list.filter((ts) => ts > cutoff);
      if (kept.length === 0) {
        this.hits.delete(key);
      } else {
        this.hits.set(key, kept);
      }
    }
  }
}
