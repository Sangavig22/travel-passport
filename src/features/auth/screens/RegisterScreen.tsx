import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '../../../components/shared/AppButton';
import { AppText } from '../../../components/shared/AppText';
import { colors, createThemedStyles } from '../../../theme/tokens';
import type { AuthStackParamList } from '../../../navigation/types';
import { AuthField } from '../components/AuthField';
import { AuthLayout, authStyles } from '../components/AuthLayout';
import { registerSchema, type RegisterForm } from '../schemas/authSchemas';
import { register } from '../api/authApi';
import { useTheme } from '../../../theme/ThemeProvider';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  useTheme();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    defaultValues: {
      fullName: '',
      email: '',
      username: '',
      password: '',
      confirmPassword: '',
    },
    resolver: async values => {
      const parsed = registerSchema.safeParse(values);
      return parsed.success
        ? { values: parsed.data, errors: {} }
        : {
            values: {},
            errors: Object.fromEntries(
              parsed.error.issues.map(issue => [
                issue.path[0],
                { type: 'validation', message: issue.message },
              ]),
            ),
          };
    },
  });

  const submit = handleSubmit(
    async ({ fullName, email, username, password }) => {
      if (loading) return;
      setLoading(true);
      setError(null);
      const [firstName, ...lastParts] = fullName.trim().split(/\s+/);
      try {
        await register({
          firstName,
          lastName: lastParts.join(' ') || firstName,
          email,
          username,
          password,
        });
        Alert.alert(
          'You’re on your way!',
          'Your demo account was submitted. Sign in with a supported DummyJSON account to explore.',
          [
            {
              text: 'Back to sign in',
              onPress: () => navigation.navigate('Login'),
            },
          ],
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Registration could not be completed. Please try again.',
        );
      } finally {
        setLoading(false);
      }
    },
  );

  return (
    <AuthLayout>
      <AppText style={authStyles.heading}>Make it{'\n'}official.</AppText>
      <AppText style={authStyles.subtitle}>
        Create your passport and start collecting the places that stay with you.
      </AppText>
      {!!error && (
        <View style={authStyles.serverError}>
          <AppText color={colors.error}>{error}</AppText>
        </View>
      )}
      <Controller
        control={control}
        name="fullName"
        render={({ field: { onChange, onBlur, value } }) => (
          <AuthField
            label="Full name"
            placeholder="Alex Morgan"
            autoCapitalize="words"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.fullName?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <AuthField
            label="Email"
            placeholder="you@example.com"
            keyboardType="email-address"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.email?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="username"
        render={({ field: { onChange, onBlur, value } }) => (
          <AuthField
            label="Username"
            placeholder="Choose a username"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.username?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <AuthField
            label="Password"
            placeholder="At least 8 characters"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            secure
            visible={showPassword}
            onToggleVisible={() => setShowPassword(shown => !shown)}
            error={errors.password?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="confirmPassword"
        render={({ field: { onChange, onBlur, value } }) => (
          <AuthField
            label="Confirm password"
            placeholder="Enter it once more"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            secure
            visible={showConfirm}
            onToggleVisible={() => setShowConfirm(shown => !shown)}
            error={errors.confirmPassword?.message}
          />
        )}
      />
      <AppButton
        title={loading ? 'Creating account…' : 'Create account'}
        disabled={loading}
        loading={loading}
        onPress={() => submit().then(() => undefined)}
      />
      <Pressable
        style={authStyles.linkRow}
        onPress={() => navigation.navigate('Login')}
        accessibilityRole="button"
      >
        <AppText color={colors.textSecondary}>
          Already have an account?{' '}
        </AppText>
        <AppText style={authStyles.link}>Sign in</AppText>
      </Pressable>
      <AppText
        variant="caption"
        color={colors.textSecondary}
        style={styles.note}
      >
        Demo registration is simulated by DummyJSON and does not save a
        permanent account.
      </AppText>
    </AuthLayout>
  );
}

const styles = createThemedStyles(
  StyleSheet.create({
    note: { textAlign: 'center', lineHeight: 18, marginTop: 6 },
  }),
);
