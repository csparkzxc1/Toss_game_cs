import type { LivesState, ProgressSyncRequest } from '@sammae/shared';
import { toss } from '../toss';

const BASE = process.env.API_BASE_URL ?? 'http://localhost:3001';

async function authHeader(): Promise<Record<string, string>> {
  const tok = await toss.getAccessToken();
  return tok ? { authorization: `Bearer ${tok}` } : {};
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = {
    'content-type': 'application/json',
    ...(await authHeader()),
    ...(init.headers as Record<string, string> | undefined),
  };
  const res = await fetch(`${BASE}${path}`, { ...init, headers });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return (await res.json()) as T;
}

export const api = {
  getLives: () => request<LivesState>('/api/lives'),
  consumeLife: () => request<LivesState>('/api/lives/consume', { method: 'POST' }),
  refillLifeByAd: () => request<LivesState>('/api/lives/refill', { method: 'POST' }),
  syncProgress: (body: ProgressSyncRequest) =>
    request<{ ok: true; score: number; stars: number }>('/api/progress/sync', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  daily: () =>
    request<{ date: string; seed: string; themeId: string; level: number }>('/api/daily/today'),
  leaderboard: (date?: string) =>
    request<{ date: string; entries: { rank: number; nickname: string; score: number }[] }>(
      `/api/leaderboard${date ? `?date=${date}` : ''}`,
    ),
  verifyIap: (body: { productId: string; orderId: string; receipt: string }) =>
    request<{ ok: boolean; gems?: number; expiresAt?: string }>('/api/iap/verify', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
};
