import { REWARDS, type LivesState } from '@sammae/shared';
import { redis } from './redis';

const KEY = (uid: string) => `lives:${uid}`;
const SUB_KEY = (uid: string) => `unlim:${uid}`;
const REFILL_DAILY = (uid: string, ymd: string) => `refill:${uid}:${ymd}`;

type Stored = {
  current: number;
  lastConsumedAt: number; // unix ms
};

export async function getLives(userId: string): Promise<LivesState> {
  const r = redis();
  const [raw, unlim] = await Promise.all([
    r.get<Stored>(KEY(userId)),
    r.get<number>(SUB_KEY(userId)),
  ]);
  const now = Date.now();

  if (unlim && unlim > now) {
    return { current: REWARDS.livesMax, max: REWARDS.livesMax, nextRefillAt: null, unlimitedUntil: unlim };
  }

  const stored: Stored = raw ?? { current: REWARDS.livesMax, lastConsumedAt: now };
  const refilled = applyAutoRefill(stored, now);
  if (refilled.current !== stored.current) await r.set(KEY(userId), refilled);

  return {
    current: refilled.current,
    max: REWARDS.livesMax,
    nextRefillAt:
      refilled.current >= REWARDS.livesMax
        ? null
        : refilled.lastConsumedAt + REWARDS.refillIntervalMs,
    unlimitedUntil: unlim && unlim > now ? unlim : null,
  };
}

function applyAutoRefill(s: Stored, now: number): Stored {
  if (s.current >= REWARDS.livesMax) return s;
  const elapsed = now - s.lastConsumedAt;
  if (elapsed < REWARDS.refillIntervalMs) return s;
  const gained = Math.floor(elapsed / REWARDS.refillIntervalMs);
  const newCount = Math.min(REWARDS.livesMax, s.current + gained);
  const newAnchor = s.lastConsumedAt + gained * REWARDS.refillIntervalMs;
  return { current: newCount, lastConsumedAt: newAnchor };
}

export async function consumeLife(userId: string): Promise<LivesState> {
  const cur = await getLives(userId);
  if (cur.unlimitedUntil) return cur;
  if (cur.current <= 0) throw new Error('No lives');

  const r = redis();
  const next: Stored = { current: cur.current - 1, lastConsumedAt: Date.now() };
  await r.set(KEY(userId), next);
  return {
    current: next.current,
    max: REWARDS.livesMax,
    nextRefillAt: next.lastConsumedAt + REWARDS.refillIntervalMs,
    unlimitedUntil: null,
  };
}

export async function refillByAd(userId: string): Promise<LivesState> {
  const r = redis();
  const ymd = new Date().toISOString().slice(0, 10);
  const used = (await r.incr(REFILL_DAILY(userId, ymd))) ?? 0;
  if (used === 1) await r.expire(REFILL_DAILY(userId, ymd), 60 * 60 * 30);
  if (used > REWARDS.dailyAdRefillCap) {
    throw new Error('Daily ad refill cap reached');
  }
  const cur = await getLives(userId);
  if (cur.unlimitedUntil) return cur;
  const next: Stored = {
    current: Math.min(REWARDS.livesMax, cur.current + 1),
    lastConsumedAt: Date.now(),
  };
  await r.set(KEY(userId), next);
  return {
    current: next.current,
    max: REWARDS.livesMax,
    nextRefillAt:
      next.current >= REWARDS.livesMax ? null : next.lastConsumedAt + REWARDS.refillIntervalMs,
    unlimitedUntil: null,
  };
}

export async function grantUnlimited(userId: string, untilMs: number): Promise<void> {
  await redis().set(SUB_KEY(userId), untilMs, { exat: Math.floor(untilMs / 1000) });
}
