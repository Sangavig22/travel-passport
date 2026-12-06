import { StyleSheet, TextInput, type TextInputProps } from 'react-native';
import { colors, radius, sizes, spacing } from '../../theme/tokens';

export type AppInputProps = TextInputProps;

export function AppInput(props: AppInputProps) {
  return (
    <TextInput
      placeholderTextColor={colors.textSecondary}
      {...props}
      style={[styles.input, props.style]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: sizes.inputHeight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.medium,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
    paddingHorizontal: spacing.medium,
    fontSize: 16,
  },
});
