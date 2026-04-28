import type { NextRequest } from 'next/server';

/**
 * In production this validates a Toss bearer token signed with TOSS_SECRET_KEY
 * and returns the resolved user_key. The miniapp client forwards the token
 * issued by `toss.user.getAccessToken()` (Apps in Toss SDK).
 *
 * For local dev we accept `Authorization: Bearer dev:<userKey>`.
 */
export async function getUserKey(req: NextRequest): Promise<string | null> {
  const auth = req.headers.get('authorization');
  if (!auth) return null;
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const token = match[1];
  if (!token) return null;

  if (token.startsWith('dev:')) return token.slice(4);

  // TODO: verify Toss-issued JWT against TOSS_SECRET_KEY (HS256), then return
  // the `userKey` claim. Until SDK contract is finalised we treat the token
  // body itself as the opaque user key.
  return token;
}

export function unauthorized() {
  return new Response(JSON.stringify({ error: 'unauthorized' }), {
    status: 401,
    headers: { 'content-type': 'application/json' },
  });
}
