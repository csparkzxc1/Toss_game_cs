# 삼매경 (Sammae-gyeong)

Triple-match emoji game for Apps in Toss. Korean caption: "같은 이모지 3개를 모아 펑!"

```
sammae-gyeong/
├── apps/
│   ├── miniapp/          # React Native + Granite client
│   └── api/              # Next.js 15 backend
├── packages/
│   ├── shared/           # zod schemas + IAP catalogue
│   ├── game-core/        # deterministic engine (zero deps)
│   └── themes/           # 8-theme emoji catalogue
└── pnpm-workspace.yaml
```

## Quick start

```bash
corepack enable
corepack prepare pnpm@9.15.0 --activate
pnpm install

# Run the test suite (game-core)
pnpm --filter @sammae/game-core test

# Backend (Next.js)
cp apps/api/.env.example apps/api/.env.local
# fill SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY,
#      UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN,
#      TOSS_APP_KEY, TOSS_SECRET_KEY
pnpm --filter @sammae/api dev   # http://localhost:3001

# Miniapp (Granite)
cp apps/miniapp/.env.example apps/miniapp/.env.local
pnpm --filter @sammae/miniapp dev
```

## Package map

| Package | Role |
|---|---|
| `@sammae/game-core` | Pure TS engine: rng, generator, solver bot, reducer, scoring, replay. **No runtime deps.** Used by both client and server. |
| `@sammae/shared` | zod schemas (`ProgressSyncRequest`, `LivesState`, ...) and IAP product catalogue. |
| `@sammae/themes` | 8 curated themes (`animal`, `snack`, `ocean`, `space`, `garden`, `music`, `sport`, `gem`) with 12-18 emojis each, palette, and Korean a11y labels. |
| `@sammae/api` | Next.js 15 backend (App Router) deployed to Vercel. |
| `@sammae/miniapp` | Granite + React Native miniapp shipped to the Apps in Toss console. |

## Anti-cheat

The server **never trusts client-reported scores**. On `/api/progress/sync`:

1. Re-runs `generateLevel({ level, theme, seed })` to reproduce the initial board.
2. Replays the action log through the same reducer the client used.
3. Computes the canonical score and rejects with HTTP 422 if the client's score
   diverges by more than `SCORE_TOLERANCE_PCT` (default 5%).

This works because both sides use the same deterministic mulberry32 RNG and
the engine is a pure function of state + actions.

## Solvability

`generator.ts` retries layouts up to 50 times, asking `solverBot.isSolvable`
(a greedy heuristic) to confirm the puzzle is winnable. Layouts that never
pass fall back to a single-layer trivial board (always solvable). The bench
test (`solverBot.test.ts`) generates 100 seeded levels and asserts 100% pass.

## Performance contract (miniapp)

`src/render/Tile.tsx` is the hot path. Rules:

- `React.memo` with a custom `areEqual` (id, state, position, interactivity).
- Position/scale/opacity live in `useSharedValue`; the worklet runs on the UI
  thread. **Never call `setState` on a tile per-frame.**
- The Reanimated babel plugin is registered last in `babel.config.js` —
  removing it silently breaks worklets.

## Backend routes

| Route | Method | Purpose |
|---|---|---|
| `/api/health` | GET | Liveness |
| `/api/lives` | GET | Current lives + next refill timestamp |
| `/api/lives/consume` | POST | Decrement on game start |
| `/api/lives/refill` | POST | +1 after rewarded ad (daily cap enforced) |
| `/api/progress/sync` | POST | Replay-verified score submission |
| `/api/daily/today` | GET | Today's daily-challenge seed |
| `/api/leaderboard` | GET | Daily leaderboard, top N |
| `/api/iap/verify` | POST | Server-side receipt verification, idempotent on `orderId` |
| `/api/usage/bonus` | POST | Toss-points bonus claim (attendance / first_clear / milestone) |
| `/api/cron/daily` | GET | Vercel cron at 00:00 KST → seeds daily challenge |

## Testing

- `pnpm --filter @sammae/game-core test` — vitest. Covers rng, board, matcher,
  scoring, reducer, generator + solver, replay parity. **32 tests.**
- `pnpm --filter @sammae/api typecheck` — strict TS.
- `pnpm --filter @sammae/miniapp typecheck` — requires installed RN deps;
  CI installs them from a pre-warmed cache.

## Pre-launch checklist (humans)

1. Register 6 IAP products in the Toss console (`sammae_subscription_monthly`,
   `_yearly`, `sammae_lifetime`, `sammae_gems_small`/`_medium`/`_large`).
2. Hand-play the first 30 seeded levels for difficulty curve check.
3. Verify each theme on iOS + Android — emoji rendering can differ.
4. Sandbox + real-device IAP & rewarded ad smoke test.
5. Toss-points promotion + biz wallet topup.
6. Privacy policy + ToS pages registered.
7. Vercel cron `0 15 * * *` enabled (Vercel detects `vercel.json` automatically).

## Known traps

- **Reanimated worklets silent fail** if `react-native-reanimated/plugin` is
  not the LAST babel plugin.
- **IAP duplicate grants**: never amend `subscriptions` on `orderId` — the
  unique constraint guarantees idempotency.
- **Daily challenge timezone**: all rotation hashes use a KST-shifted ISO date.
- **Pending orders**: home screen's mount effect calls
  `toss.getPendingOrders()` and replays each through `/api/iap/verify`. If you
  remove it, players who quit mid-payment lose their gems.
- **iOS/Android emoji parity**: 🐶/🐕 and similar pairs render very
  differently across platforms — keep visually-distinct sets in each theme.
