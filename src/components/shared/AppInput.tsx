import { StyleSheet, TextInput, type TextInputProps } from 'react-native';
import {
  colors,
  radius,
  sizes,
  spacing,
  createThemedStyles,
  baseColors,
} from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeProvider';

export type AppInputProps = TextInputProps;

export function AppInput(props: AppInputProps) {
  useTheme();
  return (
    <TextInput
      placeholderTextColor={colors.textSecondary}
      {...props}
      style={[styles.input, props.style]}
    />
  );
}

const styles = createThemedStyles(
  StyleSheet.create({
    input: {
      minHeight: sizes.inputHeight,
      borderWidth: 1,
      borderColor: baseColors.border,
      borderRadius: radius.medium,
      backgroundColor: baseColors.surface,
      color: baseColors.textPrimary,
      paddingHorizontal: spacing.medium,
      fontSize: 16,
    },
  }),
);
