/**
 * Thin wrapper around @apps-in-toss/framework. Centralised so any SDK breaking
 * change has one place to fix, and so unit tests can mock these symbols.
 *
 * Each block degrades gracefully if the SDK module isn't available (web
 * preview, jest, story books).
 */

type Haptic = 'light' | 'medium' | 'heavy' | 'success' | 'warning';

let mod: typeof import('@apps-in-toss/framework') | null = null;
try {
  mod = require('@apps-in-toss/framework');
} catch {
  mod = null;
}

export const toss = {
  available: mod !== null,

  haptic(kind: Haptic): void {
    try {
      mod?.haptic?.impact?.(kind);
    } catch {
      /* no-op */
    }
  },

  keepAwake(active: boolean): void {
    try {
      if (active) mod?.screen?.keepAwake?.();
      else mod?.screen?.releaseAwake?.();
    } catch {
      /* no-op */
    }
  },

  async getAccessToken(): Promise<string | null> {
    try {
      return (await mod?.user?.getAccessToken?.()) ?? null;
    } catch {
      return null;
    }
  },

  async showRewardedAd(slot: 'lives' | 'revive' | 'powerup'): Promise<boolean> {
    try {
      const ok = await mod?.ads?.showRewarded?.({ slot });
      return Boolean(ok);
    } catch {
      return false;
    }
  },

  async pay(productId: string): Promise<{ orderId: string; receipt: string } | null> {
    try {
      const r = await mod?.iap?.requestPayment?.({ productId });
      if (!r) return null;
      return { orderId: r.orderId, receipt: r.receipt };
    } catch {
      return null;
    }
  },

  async getPendingOrders(): Promise<Array<{ orderId: string; productId: string; receipt: string }>> {
    try {
      return (await mod?.iap?.getPendingOrders?.()) ?? [];
    } catch {
      return [];
    }
  },

  async grantPoints(amount: number, reason: string): Promise<boolean> {
    try {
      return Boolean(await mod?.points?.grant?.({ amount, reason }));
    } catch {
      return false;
    }
  },
};
