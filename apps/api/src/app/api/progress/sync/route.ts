import type { NextRequest } from 'next/server';
import { ProgressSyncRequestSchema } from '@sammae/shared';
import { generateLevel, computeScore, replay } from '@sammae/game-core';
import { getUserKey, unauthorized } from '@/lib/auth';
import { ensureUser } from '@/lib/users';
import { supabase } from '@/lib/supabase';
import { env } from '@/lib/env';
import { THEMES } from '@sammae/themes';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const key = await getUserKey(req);
  if (!key) return unauthorized();
  const userId = await ensureUser(key);

  const body = await req.json();
  const parsed = ProgressSyncRequestSchema.safeParse(body);
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: 'bad-request', details: parsed.error.flatten() }), {
      status: 400,
    });
  }
  const payload = parsed.data;

  const theme = THEMES[payload.themeId];
  if (!theme) return new Response('unknown theme', { status: 400 });

  const initial = generateLevel({
    level: payload.level,
    theme,
    seed: payload.seed,
    skipSolveCheck: true, // server doesn't need to re-validate solvability
  });
  const replayed = replay(initial, payload.actions);
  const canonical = computeScore(replayed);

  if (replayed.status !== (payload.cleared ? 'cleared' : 'over')) {
    return new Response(
      JSON.stringify({ error: 'state-mismatch', expected: replayed.status }),
      { status: 422 },
    );
  }

  const tolerance = env.scoreTolerancePct() / 100;
  const diff = Math.abs(canonical.total - payload.score);
  if (canonical.total === 0 ? diff > 0 : diff / canonical.total > tolerance) {
    return new Response(
      JSON.stringify({
        error: 'score-mismatch',
        canonical: canonical.total,
        client: payload.score,
      }),
      { status: 422 },
    );
  }

  const sb = supabase();
  await sb.from('game_records').insert({
    user_id: userId,
    level: payload.level,
    theme_id: payload.themeId,
    cleared: payload.cleared,
    stars: canonical.stars,
    score: canonical.total,
    duration_ms: payload.durationMs,
  });

  if (payload.cleared) {
    const { data: cur } = await sb
      .from('progress')
      .select('highest_level, total_stars')
      .eq('user_id', userId)
      .maybeSingle();
    const newHighest = Math.max(cur?.highest_level ?? 1, payload.level + 1);
    const newStars = (cur?.total_stars ?? 0) + canonical.stars;
    await sb.from('progress').upsert({
      user_id: userId,
      highest_level: newHighest,
      total_stars: newStars,
      updated_at: new Date().toISOString(),
    });
  }

  return Response.json({ ok: true, score: canonical.total, stars: canonical.stars });
}
