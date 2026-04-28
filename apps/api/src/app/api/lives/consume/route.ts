import type { NextRequest } from 'next/server';
import { getUserKey, unauthorized } from '@/lib/auth';
import { consumeLife } from '@/lib/lives';
import { ensureUser } from '@/lib/users';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const key = await getUserKey(req);
  if (!key) return unauthorized();
  const userId = await ensureUser(key);
  try {
    const lives = await consumeLife(userId);
    return Response.json(lives);
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 409,
      headers: { 'content-type': 'application/json' },
    });
  }
}
