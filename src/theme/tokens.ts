export type ThemeMode = 'light' | 'dark';

const lightColors = {
  background: '#F5F0E6',
  surface: '#FFFFFF',
  primary: '#142B46',
  secondary: '#6B8293',
  accent: '#D96B42',
  textPrimary: '#142B46',
  textSecondary: '#526779',
  border: '#D8DDE0',
  primarySoft: '#E7EDF1',
  skeleton: '#E8E7E2',
  heroEyebrow: '#D4E0E1',
  heroBody: '#E0E8E8',
  heroDecoration: '#718A9B',
  heroIconSurface: '#26394D',
  success: '#287A51',
  error: '#B33A3A',
  errorSurface: '#FCE9E5',
} as const;
export const baseColors = lightColors;

const darkColors = {
  background: '#101D2C',
  surface: '#1B2B3D',
  primary: '#F5F0E6',
  secondary: '#A9B8C8',
  accent: '#E58A56',
  textPrimary: '#F5F0E6',
  textSecondary: '#A9B8C8',
  border: '#34475B',
  primarySoft: '#26394D',
  skeleton: '#26394D',
  heroEyebrow: '#142B46',
  heroBody: '#526779',
  heroDecoration: '#142B46',
  heroIconSurface: '#E7DED0',
  success: '#78C99A',
  error: '#FF9A8D',
  errorSurface: '#482F36',
} as const;

let activeMode: ThemeMode = 'light';
export function setActiveTheme(mode: ThemeMode) {
  activeMode = mode;
}
export function getActiveTheme(): ThemeMode {
  return activeMode;
}

type Palette = typeof lightColors;
const activePalette = () => (activeMode === 'dark' ? darkColors : lightColors);

// Keep existing component imports simple while making colors resolve on render.
export const colors = new Proxy(lightColors, {
  get: (_target, property: keyof Palette) => activePalette()[property],
}) as Palette;

const colorNamesByHex = new Map<string, keyof Palette>();
for (const key of Object.keys(lightColors) as (keyof Palette)[]) {
  colorNamesByHex.set(lightColors[key].toLowerCase(), key);
}
for (const key of Object.keys(darkColors) as (keyof Palette)[]) {
  const darkHex = darkColors[key].toLowerCase();
  if (!colorNamesByHex.has(darkHex)) colorNamesByHex.set(darkHex, key);
}
colorNamesByHex.set('#fce9e5', 'errorSurface');

/** Returns plain style objects using the active palette when each style is read. */
export function createThemedStyles<T extends Record<string, unknown>>(
  source: T,
): T {
  return new Proxy(Object.create(null) as T, {
    get(_target, styleName: string) {
      const style = source[styleName as keyof T];
      if (!style || typeof style !== 'object') return style;
      const themedStyle = { ...style } as Record<string, unknown>;
      for (const [property, value] of Object.entries(themedStyle)) {
        if (typeof value !== 'string') continue;
        const token = colorNamesByHex.get(value.toLowerCase());
        if (token) themedStyle[property] = activePalette()[token];
      }
      return themedStyle;
    },
  });
}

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
export const radius = { small: 10, medium: 18, large: 26, pill: 999 } as const;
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
