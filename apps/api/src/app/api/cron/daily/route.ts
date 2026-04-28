import type { NextRequest } from 'next/server';
import type { ThemeId } from '@sammae/shared';
import { dailySeed } from '@sammae/game-core';
import { supabase } from '@/lib/supabase';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ROTATION: ThemeId[] = ['animal', 'snack', 'ocean', 'space', 'garden', 'music', 'sport'];

/**
 * Vercel cron at "0 15 * * *" (UTC) = 00:00 KST.
 * Header `x-vercel-cron: 1` is set by Vercel; reject anonymous calls in prod.
 */
export async function GET(req: NextRequest) {
  const isCron = req.headers.get('x-vercel-cron') === '1';
  if (process.env.NODE_ENV === 'production' && !isCron) {
    return new Response('forbidden', { status: 403 });
  }

  const today = new Date();
  const kstMs = today.getTime() + 9 * 60 * 60 * 1000;
  const date = new Date(kstMs).toISOString().slice(0, 10);
  const idx = Math.abs(hash(date)) % ROTATION.length;
  const themeId = ROTATION[idx] ?? 'animal';
  const level = 10 + (Math.abs(hash(date)) % 50);

  const sb = supabase();
  const { error } = await sb
    .from('daily_challenge')
    .upsert({ date, level_seed: dailySeed(date, themeId), theme_id: themeId, level });
  if (error) return new Response(error.message, { status: 500 });
  return Response.json({ ok: true, date, themeId, level });
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}
