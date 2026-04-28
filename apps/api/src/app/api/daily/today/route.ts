import type { NextRequest } from 'next/server';
import type { ThemeId } from '@sammae/shared';
import { dailySeed } from '@sammae/game-core';
import { supabase } from '@/lib/supabase';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ROTATION: ThemeId[] = ['animal', 'snack', 'ocean', 'space', 'garden', 'music', 'sport'];

function todayKstIso(): string {
  const d = new Date();
  const kstMs = d.getTime() + 9 * 60 * 60 * 1000;
  return new Date(kstMs).toISOString().slice(0, 10);
}

export async function GET(_req: NextRequest) {
  const date = todayKstIso();
  const sb = supabase();
  const existing = await sb.from('daily_challenge').select('*').eq('date', date).maybeSingle();
  if (existing.data) return Response.json(existing.data);

  // Generate on-demand if cron hasn't run yet.
  const idx = Math.abs(hashDate(date)) % ROTATION.length;
  const themeId = ROTATION[idx] ?? 'animal';
  const level = 10 + (Math.abs(hashDate(date)) % 50); // mid-range level
  const seed = dailySeed(date, themeId);

  const inserted = await sb
    .from('daily_challenge')
    .insert({ date, level_seed: seed, theme_id: themeId, level })
    .select('*')
    .single();

  if (inserted.error) return new Response(inserted.error.message, { status: 500 });
  return Response.json({
    date,
    seed: inserted.data.level_seed,
    themeId: inserted.data.theme_id,
    level: inserted.data.level,
  });
}

function hashDate(date: string): number {
  let h = 0;
  for (let i = 0; i < date.length; i++) h = (h * 31 + date.charCodeAt(i)) | 0;
  return h;
}
