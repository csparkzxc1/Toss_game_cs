import type { NextRequest } from 'next/server';
import { getUserKey, unauthorized } from '@/lib/auth';
import { getLives } from '@/lib/lives';
import { ensureUser } from '@/lib/users';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const key = await getUserKey(req);
  if (!key) return unauthorized();
  const userId = await ensureUser(key);
  const lives = await getLives(userId);
  return Response.json(lives);
}
