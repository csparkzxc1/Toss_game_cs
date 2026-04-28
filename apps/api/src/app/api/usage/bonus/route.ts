import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { getUserKey, unauthorized } from '@/lib/auth';
import { ensureUser } from '@/lib/users';
import { redis } from '@/lib/redis';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const BodySchema = z.object({
  kind: z.enum(['attendance', 'first_clear', 'milestone']),
  level: z.number().int().optional(), // for milestone
});

const POINTS = {
  attendance: 200, // 7-day streak
  first_clear: 50,
  milestone: { 10: 100, 30: 100, 60: 100, 100: 100 } as Record<number, number>,
};

export async function POST(req: NextRequest) {
  const key = await getUserKey(req);
  if (!key) return unauthorized();
  const userId = await ensureUser(key);

  const body = BodySchema.safeParse(await req.json());
  if (!body.success) return new Response('bad-request', { status: 400 });

  const r = redis();
  const today = new Date().toISOString().slice(0, 10);

  if (body.data.kind === 'attendance') {
    const streakKey = `att:${userId}`;
    const lastKey = `att:last:${userId}`;
    const last = (await r.get<string>(lastKey)) ?? '';
    if (last === today) return Response.json({ ok: true, alreadyClaimed: true });

    const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
    const streak = last === yesterday ? ((await r.incr(streakKey)) ?? 1) : (await r.set(streakKey, 1) ? 1 : 1);
    await r.set(lastKey, today);

    if (streak === 7) {
      await r.set(streakKey, 0);
      return Response.json({ ok: true, points: POINTS.attendance, reason: 'attendance_7d' });
    }
    return Response.json({ ok: true, streak });
  }

  if (body.data.kind === 'first_clear') {
    const claimedKey = `firstclear:${userId}`;
    const exists = await r.get(claimedKey);
    if (exists) return Response.json({ ok: true, alreadyClaimed: true });
    await r.set(claimedKey, 1);
    return Response.json({ ok: true, points: POINTS.first_clear, reason: 'first_clear' });
  }

  if (body.data.kind === 'milestone') {
    const level = body.data.level ?? 0;
    const award = POINTS.milestone[level];
    if (!award) return Response.json({ ok: true });
    const claimedKey = `ms:${userId}:${level}`;
    const exists = await r.get(claimedKey);
    if (exists) return Response.json({ ok: true, alreadyClaimed: true });
    await r.set(claimedKey, 1);
    return Response.json({ ok: true, points: award, reason: `milestone_${level}` });
  }

  return Response.json({ ok: false });
}
