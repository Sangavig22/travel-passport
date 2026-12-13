import type { PropsWithChildren } from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';
import { colors, typography } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeProvider';

type AppTextProps = PropsWithChildren<
  TextProps & { variant?: 'heading' | 'body' | 'caption'; color?: string }
>;

const variantStyles: Record<NonNullable<AppTextProps['variant']>, TextStyle> = {
  heading: { fontSize: typography.heading2, fontWeight: '700' },
  body: { fontSize: typography.body, fontWeight: '400' },
  caption: { fontSize: typography.caption, fontWeight: '400' },
};

export function AppText({
  variant = 'body',
  color = colors.textPrimary,
  style,
  ...props
}: AppTextProps) {
  useTheme();
  return <Text {...props} style={[variantStyles[variant], { color }, style]} />;
}
