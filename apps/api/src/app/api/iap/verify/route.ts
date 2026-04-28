import type { NextRequest } from 'next/server';
import { IAP_PRODUCTS, IapVerifyRequestSchema } from '@sammae/shared';
import { getUserKey, unauthorized } from '@/lib/auth';
import { ensureUser } from '@/lib/users';
import { supabase } from '@/lib/supabase';
import { env } from '@/lib/env';
import { grantUnlimited } from '@/lib/lives';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const key = await getUserKey(req);
  if (!key) return unauthorized();
  const userId = await ensureUser(key);

  const body = await req.json();
  const parsed = IapVerifyRequestSchema.safeParse(body);
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: 'bad-request' }), { status: 400 });
  }

  const product = IAP_PRODUCTS[parsed.data.productId];
  if (!product) return new Response('unknown product', { status: 400 });

  // Toss-side verification call.
  const verify = await fetch(env.tossIapVerifyUrl(), {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${env.tossSecret()}`,
    },
    body: JSON.stringify({
      orderId: parsed.data.orderId,
      productId: parsed.data.productId,
      receipt: parsed.data.receipt,
    }),
  });

  if (!verify.ok) {
    return new Response(JSON.stringify({ error: 'verify-failed' }), { status: 402 });
  }

  const sb = supabase();

  // Idempotency: same order_id can't be applied twice.
  const dup = await sb.from('subscriptions').select('id').eq('order_id', parsed.data.orderId).maybeSingle();
  if (dup.data) return Response.json({ ok: true, duplicate: true });

  if (product.type === 'gems' && product.gems) {
    const cur = await sb.from('progress').select('gems').eq('user_id', userId).maybeSingle();
    const newGems = (cur.data?.gems ?? 0) + product.gems;
    await sb.from('progress').upsert({ user_id: userId, gems: newGems });
    await sb.from('subscriptions').insert({
      user_id: userId,
      product_id: product.id,
      order_id: parsed.data.orderId,
      status: 'consumed',
      expires_at: null,
    });
    return Response.json({ ok: true, gems: newGems });
  }

  if (product.type === 'subscription' || product.type === 'lifetime') {
    const expires =
      product.type === 'lifetime'
        ? new Date('2099-12-31').toISOString()
        : new Date(Date.now() + (product.durationDays ?? 30) * 86_400_000).toISOString();

    await sb.from('subscriptions').insert({
      user_id: userId,
      product_id: product.id,
      order_id: parsed.data.orderId,
      status: 'active',
      expires_at: expires,
    });
    await grantUnlimited(userId, new Date(expires).getTime());
    return Response.json({ ok: true, expiresAt: expires });
  }

  return Response.json({ ok: true });
}
