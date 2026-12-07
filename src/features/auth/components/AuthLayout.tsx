import type { PropsWithChildren } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { AppIcon } from '../../../components/shared/AppIcon';
import { AppText } from '../../../components/shared/AppText';
import { colors, radius, spacing } from '../../../theme/tokens';

export function AuthLayout({ children }: PropsWithChildren) {
  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brand}>
          <View style={styles.mark}>
            <AppIcon name="compass" color={colors.surface} size={24} />
          </View>
          <AppText style={styles.brandName}>Travel Passport</AppText>
        </View>
        {children}
        <AppText
          variant="caption"
          color={colors.textSecondary}
          style={styles.footer}
        >
          DISCOVER THE WORLD · COLLECT EXPERIENCES
        </AppText>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export const authStyles = StyleSheet.create({
  heading: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '700',
    marginTop: spacing.extraLarge,
  },
  subtitle: {
    color: colors.textSecondary,
    lineHeight: 23,
    marginTop: spacing.small,
    marginBottom: spacing.large,
  },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 7 },
  field: { marginBottom: spacing.medium },
  inputWrap: { position: 'relative', justifyContent: 'center' },
  input: { paddingRight: 54 },
  eye: {
    position: 'absolute',
    right: 5,
    top: 2,
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: { marginTop: 5, lineHeight: 18 },
  serverError: {
    backgroundColor: '#FCE9E5',
    padding: 12,
    borderRadius: radius.small,
    marginBottom: spacing.medium,
  },
  linkRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.large,
    minHeight: 48,
  },
  link: { color: colors.primary, fontWeight: '700' },
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: {
    flexGrow: 1,
    paddingHorizontal: 26,
    paddingTop: 34,
    paddingBottom: 22,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: {
    width: 42,
    height: 42,
    backgroundColor: colors.primary,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: { fontSize: 18, fontWeight: '700', letterSpacing: 0.2 },
  footer: {
    textAlign: 'center',
    letterSpacing: 1.2,
    marginTop: 'auto',
    paddingTop: 30,
  },
});
