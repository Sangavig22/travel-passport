import { useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  type PressableProps,
} from 'react-native';
import { AppText } from './AppText';
import {
  colors,
  radius,
  sizes,
  spacing,
  createThemedStyles,
  baseColors,
} from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeProvider';

type AppButtonProps = Omit<PressableProps, 'children'> & {
  title: string;
  variant?: 'primary' | 'secondary';
  loading?: boolean;
};

export function AppButton({
  title,
  variant = 'primary',
  disabled,
  loading = false,
  style,
  onPressIn,
  onPressOut,
  ...props
}: AppButtonProps) {
  useTheme();
  const pressScale = useRef(new Animated.Value(1)).current;
  const secondary = variant === 'secondary';
  const animateScale = (toValue: number) =>
    Animated.spring(pressScale, {
      toValue,
      useNativeDriver: true,
      speed: 30,
      bounciness: 4,
    }).start();
  return (
    <Animated.View style={{ transform: [{ scale: pressScale }] }}>
      <Pressable
        accessibilityRole="button"
        disabled={disabled || loading}
        accessibilityState={{ disabled: disabled || loading, busy: loading }}
        onPressIn={event => {
          animateScale(0.97);
          onPressIn?.(event);
        }}
        onPressOut={event => {
          animateScale(1);
          onPressOut?.(event);
        }}
        style={({ pressed }) => [
          styles.button,
          secondary && styles.secondary,
          (disabled || loading) && styles.disabled,
          pressed && styles.pressed,
          typeof style === 'function' ? style({ pressed }) : style,
        ]}
        {...props}
      >
        {loading ? (
          <ActivityIndicator
            color={secondary ? colors.primary : colors.surface}
          />
        ) : (
          <AppText
            color={secondary ? colors.primary : colors.surface}
            style={styles.label}
          >
            {title}
          </AppText>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = createThemedStyles(
  StyleSheet.create({
    button: {
      minHeight: sizes.buttonHeight,
      borderRadius: radius.medium,
      backgroundColor: baseColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.large,
    },
    secondary: {
      backgroundColor: baseColors.surface,
      borderWidth: 1,
      borderColor: baseColors.border,
    },
    disabled: { opacity: 0.5 },
    pressed: { opacity: 0.82 },
    label: { fontWeight: '600' },
  }),
);
