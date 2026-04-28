function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
}

function optional(name: string, fallback = ''): string {
  return process.env[name] ?? fallback;
}

export const env = {
  supabaseUrl: () => required('SUPABASE_URL'),
  supabaseServiceKey: () => required('SUPABASE_SERVICE_ROLE_KEY'),
  upstashUrl: () => required('UPSTASH_REDIS_REST_URL'),
  upstashToken: () => required('UPSTASH_REDIS_REST_TOKEN'),
  tossAppKey: () => required('TOSS_APP_KEY'),
  tossSecret: () => required('TOSS_SECRET_KEY'),
  tossIapVerifyUrl: () =>
    optional('TOSS_IAP_VERIFY_URL', 'https://apps.toss.im/api/v1/iap/verify'),
  scoreTolerancePct: () => Number(optional('SCORE_TOLERANCE_PCT', '5')),
};
