import type { NextRequest } from 'next/server';
import { getUserKey, unauthorized } from '@/lib/auth';
import { refillByAd } from '@/lib/lives';
import { ensureUser } from '@/lib/users';
import { rateLimiter } from '@/lib/redis';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const limiter = rateLimiter('lives-refill', 5, 60); // 5/min as a flood guard

export async function POST(req: NextRequest) {
  const key = await getUserKey(req);
  if (!key) return unauthorized();
  const ok = await limiter.limit(key);
  if (!ok.success) {
    return new Response(JSON.stringify({ error: 'rate-limited' }), { status: 429 });
  }
  const userId = await ensureUser(key);
  try {
    const lives = await refillByAd(userId);
    return Response.json(lives);
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 409 });
  }
}
