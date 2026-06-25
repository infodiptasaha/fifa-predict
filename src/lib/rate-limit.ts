/**
 * Minimal in-memory rate limiter to slow down brute-force attempts on
 * login / password-reset / registration.
 *
 * Caveat: this resets on cold start and is per-instance, so it is NOT a
 * substitute for a real rate limiter (e.g. Upstash Redis, Vercel Firewall,
 * or Cloudflare) in a multi-instance production deployment. It is here as
 * a baseline so the endpoints are never completely unprotected out of the
 * box. Swap in a distributed limiter before relying on this at scale.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1 };
  }

  if (bucket.count >= limit) {
    return { allowed: false, remaining: 0 };
  }

  bucket.count += 1;
  return { allowed: true, remaining: limit - bucket.count };
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return headers.get("x-real-ip") || "unknown";
}
