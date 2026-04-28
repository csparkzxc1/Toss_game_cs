import type { NextRequest } from 'next/server';
import { supabase } from '@/lib/supabase';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const date = url.searchParams.get('date') ?? new Date().toISOString().slice(0, 10);
  const limit = Math.min(100, Math.max(10, Number(url.searchParams.get('limit') ?? '50')));

  const sb = supabase();
  const rows = await sb
    .from('daily_leaderboard')
    .select('user_id, score, users:user_id(toss_user_key)')
    .eq('date', date)
    .order('score', { ascending: false })
    .limit(limit);

  if (rows.error) return new Response(rows.error.message, { status: 500 });

  const entries =
    rows.data?.map((r, i) => ({
      userId: r.user_id,
      nickname: anonymise(r.user_id),
      score: r.score,
      rank: i + 1,
    })) ?? [];

  return Response.json({ date, entries });
}

function anonymise(uid: string): string {
  return `Player_${uid.slice(0, 6)}`;
}
