import { Pressable, StyleSheet, View } from 'react-native';
import { AppIcon } from '../../../components/shared/AppIcon';
import { AppInput } from '../../../components/shared/AppInput';
import { AppText } from '../../../components/shared/AppText';
import { colors, createThemedStyles, baseColors } from '../../../theme/tokens';
import { authStyles } from './AuthLayout';
import { useTheme } from '../../../theme/ThemeProvider';

type Props = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  placeholder?: string;
  secure?: boolean;
  visible?: boolean;
  onToggleVisible?: () => void;
  keyboardType?: 'default' | 'email-address';
  autoCapitalize?: 'none' | 'words';
};

export function AuthField({
  label,
  error,
  secure,
  visible,
  onToggleVisible,
  ...inputProps
}: Props) {
  useTheme();
  return (
    <View style={authStyles.field}>
      <AppText style={authStyles.label}>{label}</AppText>
      <View style={authStyles.inputWrap}>
        <AppInput
          {...inputProps}
          secureTextEntry={secure && !visible}
          autoCapitalize={inputProps.autoCapitalize ?? 'none'}
          autoCorrect={false}
          style={[
            styles.input,
            secure && authStyles.input,
            error ? styles.invalid : null,
          ]}
        />
        {secure && (
          <Pressable
            onPress={onToggleVisible}
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Hide password' : 'Show password'}
            style={authStyles.eye}
          >
            <AppIcon
              name={visible ? 'eye-off' : 'eye'}
              color={colors.textSecondary}
              size={20}
            />
          </Pressable>
        )}
      </View>
      {!!error && (
        <AppText
          variant="caption"
          color={colors.error}
          style={authStyles.error}
        >
          {error}
        </AppText>
      )}
    </View>
  );
}

const styles = createThemedStyles(
  StyleSheet.create({
    input: { backgroundColor: baseColors.surface },
    invalid: { borderColor: baseColors.error },
  }),
);
