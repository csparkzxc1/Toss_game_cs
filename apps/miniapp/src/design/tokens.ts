export const colors = {
  toss: '#3182F6',
  tossDark: '#1B64DA',
  bg: '#FFFFFF',
  surface: '#F2F4F6',
  text: '#191F28',
  textSecondary: '#4E5968',
  textMuted: '#8B95A1',
  warning: '#FF6B6B',
  success: '#0FBA81',
  star: '#FFD23F',
  border: '#E5E8EB',
} as const;

export const radius = {
  sm: 8,
  md: 14,
  lg: 22,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const font = {
  size: { xs: 11, sm: 13, md: 15, lg: 17, xl: 22, xxl: 28 },
  weight: { regular: '400', medium: '500', bold: '700' } as const,
} as const;

export const shadow = {
  card: {
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
} as const;

export const TILE_SIZE = 56;
export const TILE_GAP = 4;
