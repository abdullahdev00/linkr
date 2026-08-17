export const colors = {
  primary: {
    deepPurple: '#4A3FCF',
    violet: '#6C5CE7',
    lavender: '#9B8FFF',
  },
  background: {
    white: '#FFFFFF',
    offWhite: '#F5F5FA',
    card: '#FFFFFF',
  },
  text: {
    onDark: '#FFFFFF',
    onLight: '#1A1A2E',
    muted: '#8A8A9E',
  },
  accent: {
    success: '#2ECC71',
    danger: '#E74C3C',
    teal: '#00CFC1',
  },
} as const;

export type Colors = typeof colors;
