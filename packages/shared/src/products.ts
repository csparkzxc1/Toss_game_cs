export type IapProduct = {
  id: string;
  type: 'subscription' | 'lifetime' | 'gems';
  priceKrw: number;
  gems?: number;
  durationDays?: number;
  label: string;
};

export const IAP_PRODUCTS: Record<string, IapProduct> = {
  sammae_subscription_monthly: {
    id: 'sammae_subscription_monthly',
    type: 'subscription',
    priceKrw: 4900,
    durationDays: 30,
    label: '월간 구독',
  },
  sammae_subscription_yearly: {
    id: 'sammae_subscription_yearly',
    type: 'subscription',
    priceKrw: 39000,
    durationDays: 365,
    label: '연간 구독 (33% 할인)',
  },
  sammae_lifetime: {
    id: 'sammae_lifetime',
    type: 'lifetime',
    priceKrw: 19900,
    label: '평생 이용권',
  },
  sammae_gems_small: {
    id: 'sammae_gems_small',
    type: 'gems',
    priceKrw: 1100,
    gems: 110,
    label: '보석 110개',
  },
  sammae_gems_medium: {
    id: 'sammae_gems_medium',
    type: 'gems',
    priceKrw: 3300,
    gems: 350,
    label: '보석 350개 (+6% 보너스)',
  },
  sammae_gems_large: {
    id: 'sammae_gems_large',
    type: 'gems',
    priceKrw: 9900,
    gems: 1100,
    label: '보석 1,100개 (+10% 보너스)',
  },
};

export const POWERUP_COSTS = {
  undo: 30,
  draw: 30,
  shuffle: 30,
  plusTwo: 50,
} as const;

export const REWARDS = {
  startingGems: 50,
  livesMax: 5,
  refillIntervalMs: 30 * 60 * 1000,
  dailyAdRefillCap: 5,
  dailyTotalAdCap: 8,
  reviveAdsPerGame: 1,
} as const;
