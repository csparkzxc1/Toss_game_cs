import { toss } from '../toss';
import { api } from '../api/client';

type BonusKind = 'attendance' | 'first_clear' | 'milestone';

/**
 * Asks the backend whether this event qualifies for a Toss-points bonus
 * (atomic, single-claim per user/day/level). On success, asks the SDK to
 * actually grant the points.
 */
export async function claimBonus(kind: BonusKind, level?: number): Promise<number> {
  const res = await fetch(`${process.env.API_BASE_URL ?? ''}/api/usage/bonus`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ kind, level }),
  })
    .then((r) => r.json() as Promise<{ ok: boolean; points?: number; reason?: string }>)
    .catch(() => null);

  if (!res?.points) return 0;
  await toss.grantPoints(res.points, res.reason ?? kind);
  return res.points;
}

export const bonus = { claim: claimBonus };

// Re-export api for convenience callers.
export { api };
