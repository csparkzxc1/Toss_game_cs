import { supabase } from './supabase';

export async function ensureUser(tossUserKey: string): Promise<string> {
  const sb = supabase();
  const existing = await sb
    .from('users')
    .select('id')
    .eq('toss_user_key', tossUserKey)
    .maybeSingle();
  if (existing.data?.id) return existing.data.id as string;
  const inserted = await sb
    .from('users')
    .insert({ toss_user_key: tossUserKey })
    .select('id')
    .single();
  if (inserted.error) throw inserted.error;
  return inserted.data.id as string;
}
