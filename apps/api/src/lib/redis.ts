import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';
import { env } from './env';

let cachedRedis: Redis | null = null;

export function redis(): Redis {
  if (cachedRedis) return cachedRedis;
  cachedRedis = new Redis({ url: env.upstashUrl(), token: env.upstashToken() });
  return cachedRedis;
}

export function rateLimiter(name: string, limit: number, windowSec: number): Ratelimit {
  return new Ratelimit({
    redis: redis(),
    limiter: Ratelimit.slidingWindow(limit, `${windowSec} s`),
    prefix: `rl:${name}`,
    analytics: false,
  });
}
