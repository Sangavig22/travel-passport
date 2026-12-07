export const colors = {
  primary: '#173F4F',
  secondary: '#E7824A',
  background: '#F7F5EF',
  surface: '#FFFFFF',
  textPrimary: '#192522',
  textSecondary: '#64716D',
  border: '#DCE3DF',
  primarySoft: '#E9F0F1',
  skeleton: '#E8ECE9',
  heroEyebrow: '#D4E0E1',
  heroBody: '#E0E8E8',
  success: '#287A51',
  error: '#B33A3A',
} as const;

export const typography = {
  heading1: 32,
  heading2: 24,
  heading3: 20,
  body: 16,
  bodySmall: 14,
  caption: 12,
  weightRegular: '400',
  weightMedium: '500',
  weightSemibold: '600',
  weightBold: '700',
} as const;

export const spacing = {
  small: 8,
  medium: 16,
  large: 24,
  extraLarge: 32,
} as const;
export const radius = { small: 8, medium: 16, large: 24, pill: 999 } as const;
export const elevation = {
  card: {
    elevation: 2,
    shadowColor: '#17372F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
} as const;
export const sizes = { buttonHeight: 52, inputHeight: 52, icon: 20 } as const;

export const theme = {
  colors,
  typography,
  spacing,
  radius,
  elevation,
  sizes,
} as const;
export type AppTheme = typeof theme;
