export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  borderRadius: {
    card: 20,
    pill: 999,
  },
} as const;

export type Spacing = typeof spacing;
