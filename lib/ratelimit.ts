/**
 * Rate limiting via Upstash Redis.
 * Gracefully skips (allows all requests) when UPSTASH_REDIS_REST_URL is not set,
 * so the app works in dev without Redis configured.
 */

let Ratelimit: any;
let Redis: any;

function isUpstashConfigured() {
  return !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
}

async function getClients() {
  if (!isUpstashConfigured()) return { ratelimit: null, redis: null };
  if (!Ratelimit) {
    const rl = await import('@upstash/ratelimit');
    const rd = await import('@upstash/redis');
    Ratelimit = rl.Ratelimit;
    Redis     = rd.Redis;
  }
  const redis = new Redis({
    url:   process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
  });
  return { Ratelimit, redis };
}

export type RateLimitResult = { success: boolean; limit: number; remaining: number; reset: number };

export async function rateLimit(
  identifier: string,
  requests: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  if (!isUpstashConfigured()) {
    return { success: true, limit: requests, remaining: requests, reset: 0 };
  }

  const { Ratelimit: RL, redis } = await getClients();
  if (!RL || !redis) {
    return { success: true, limit: requests, remaining: requests, reset: 0 };
  }

  const limiter = new RL({
    redis,
    limiter: RL.slidingWindow(requests, `${windowSeconds}s`),
    analytics: false,
  });

  const result = await limiter.limit(identifier);
  return {
    success:   result.success,
    limit:     result.limit,
    remaining: result.remaining,
    reset:     result.reset,
  };
}

export function getClientIp(req: Request): string {
  const forwarded = (req as any).headers?.get('x-forwarded-for');
  const realIp    = (req as any).headers?.get('x-real-ip');
  if (forwarded) return forwarded.split(',')[0].trim();
  if (realIp)    return realIp.trim();
  return 'unknown';
}
