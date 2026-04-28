import { z } from 'zod';

export const ThemeIdSchema = z.enum([
  'animal',
  'snack',
  'ocean',
  'space',
  'garden',
  'music',
  'sport',
  'gem',
]);
export type ThemeId = z.infer<typeof ThemeIdSchema>;

export const ActionLogEntrySchema = z.object({
  t: z.number().int().nonnegative(), // ms since start
  type: z.enum([
    'TAP_TILE',
    'USE_POWERUP_UNDO',
    'USE_POWERUP_DRAW',
    'USE_POWERUP_SHUFFLE',
    'USE_POWERUP_PLUS_TWO',
    'REVIVE',
  ]),
  payload: z.record(z.unknown()).optional(),
});
export type ActionLogEntry = z.infer<typeof ActionLogEntrySchema>;

export const ProgressSyncRequestSchema = z.object({
  level: z.number().int().positive(),
  themeId: ThemeIdSchema,
  cleared: z.boolean(),
  score: z.number().int().nonnegative(),
  durationMs: z.number().int().nonnegative(),
  stars: z.number().int().min(0).max(3),
  seed: z.string().min(1).max(64),
  actions: z.array(ActionLogEntrySchema).max(2000),
});
export type ProgressSyncRequest = z.infer<typeof ProgressSyncRequestSchema>;

export const LivesStateSchema = z.object({
  current: z.number().int().min(0),
  max: z.number().int().min(1),
  nextRefillAt: z.number().int().nullable(), // unix ms
  unlimitedUntil: z.number().int().nullable(),
});
export type LivesState = z.infer<typeof LivesStateSchema>;

export const LeaderboardEntrySchema = z.object({
  userId: z.string(),
  nickname: z.string(),
  score: z.number().int(),
  rank: z.number().int().positive(),
});
export type LeaderboardEntry = z.infer<typeof LeaderboardEntrySchema>;

export const IapVerifyRequestSchema = z.object({
  productId: z.string(),
  orderId: z.string(),
  receipt: z.string(),
});
export type IapVerifyRequest = z.infer<typeof IapVerifyRequestSchema>;

export const DailyChallengeSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  seed: z.string().min(1),
  themeId: ThemeIdSchema,
  level: z.number().int().positive(),
});
export type DailyChallenge = z.infer<typeof DailyChallengeSchema>;
