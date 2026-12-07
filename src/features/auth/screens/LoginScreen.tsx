import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '../../../components/shared/AppButton';
import { AppText } from '../../../components/shared/AppText';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { signIn } from '../state/authSlice';
import { loginSchema, type LoginForm } from '../schemas/authSchemas';
import type { AuthStackParamList } from '../../../navigation/types';
import { colors } from '../../../theme/tokens';
import { AuthField } from '../components/AuthField';
import { AuthLayout, authStyles } from '../components/AuthLayout';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector(state => state.auth);
  const [showPassword, setShowPassword] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    defaultValues: { username: '', password: '' },
    resolver: async values => {
      const parsed = loginSchema.safeParse(values);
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
  const submit = handleSubmit(values =>
    dispatch(signIn(values)).then(() => undefined),
  );

  return (
    <AuthLayout>
      <AppText style={authStyles.heading}>
        Your next chapter{'\n'}starts here.
      </AppText>
      <AppText style={authStyles.subtitle}>
        Sign in to keep your travel memories close and discover somewhere new.
      </AppText>
      {!!error && (
        <View style={authStyles.serverError}>
          <AppText color={colors.error}>{error}</AppText>
        </View>
      )}
      <Controller
        control={control}
        name="username"
        render={({ field: { onChange, onBlur, value } }) => (
          <AuthField
            label="Username"
            placeholder="e.g. emilys"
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
            placeholder="Your password"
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
      <AppButton
        title={isLoading ? 'Signing in…' : 'Sign in'}
        disabled={isLoading}
        onPress={() => submit().then(() => undefined)}
      />
      {isLoading && (
        <ActivityIndicator color={colors.primary} style={styles.loading} />
      )}
      <Pressable
        style={authStyles.linkRow}
        onPress={() => navigation.navigate('Register')}
        accessibilityRole="button"
      >
        <AppText color={colors.textSecondary}>New to Travel Passport? </AppText>
        <AppText style={authStyles.link}>Create account</AppText>
      </Pressable>
      <AppText
        variant="caption"
        color={colors.textSecondary}
        style={styles.hint}
      >
        Demo API sign-in uses a DummyJSON username and password.
      </AppText>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  loading: { marginTop: 12 },
  hint: { textAlign: 'center', marginTop: 12, lineHeight: 18 },
});
