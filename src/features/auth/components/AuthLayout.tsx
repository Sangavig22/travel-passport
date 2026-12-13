import { useEffect, useState, type PropsWithChildren } from 'react';
import {
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { AppIcon } from '../../../components/shared/AppIcon';
import { AppText } from '../../../components/shared/AppText';
import {
  colors,
  radius,
  spacing,
  createThemedStyles,
  baseColors,
} from '../../../theme/tokens';
import { Pressable } from 'react-native';
import { useTheme } from '../../../theme/ThemeProvider';

export function AuthLayout({ children }: PropsWithChildren) {
  const { mode, toggleTheme } = useTheme();
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', () =>
      setKeyboardVisible(true),
    );
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () =>
      setKeyboardVisible(false),
    );

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);
  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {!keyboardVisible && (
          <View style={styles.topRow}>
            <View style={styles.brand}>
              <View style={styles.mark}>
                <AppIcon name="compass" color={colors.surface} size={24} />
              </View>
              <AppText style={styles.brandName}>Travel Passport</AppText>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Switch to ${
                mode === 'dark' ? 'light' : 'dark'
              } theme`}
              onPress={toggleTheme}
              style={styles.themeToggle}
            >
              <AppIcon
                name={mode === 'dark' ? 'sun' : 'moon'}
                color={colors.primary}
                size={19}
              />
            </Pressable>
          </View>
        )}
        {!keyboardVisible && (
          <View style={styles.passportHero}>
            <View style={styles.heroRoute} />
            <View style={styles.passportCover}>
              <View style={styles.passportEmblem}>
                <AppIcon name="globe" color={colors.accent} size={30} />
              </View>
              <AppText color={colors.surface} style={styles.passportTitle}>
                PASSPORT
              </AppText>
              <AppText color={colors.surface} style={styles.passportSubtitle}>
                EXPLORER EDITION
              </AppText>
              <View style={styles.passportRule} />
            </View>
            <View style={styles.heroStamp}>
              <AppIcon name="map-pin" color={colors.accent} size={18} />
            </View>
            <View style={styles.heroCopy}>
              <AppText style={styles.heroEyebrow}>YOUR WORLD, OPEN</AppText>
              <AppText style={styles.heroTitle}>
                Discover the world.{'\n'}Collect experiences.
              </AppText>
            </View>
          </View>
        )}
        {children}
        {!keyboardVisible && (
          <AppText
            variant="caption"
            color={colors.textSecondary}
            style={styles.footer}
          >
            DISCOVER THE WORLD | COLLECT EXPERIENCES
          </AppText>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export const authStyles = createThemedStyles(
  StyleSheet.create({
    heading: {
      fontSize: 30,
      lineHeight: 36,
      fontWeight: '700',
      marginTop: spacing.extraLarge,
    },
    subtitle: {
      color: baseColors.textSecondary,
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
    link: { color: baseColors.primary, fontWeight: '700' },
  }),
);

const styles = createThemedStyles(
  StyleSheet.create({
    root: { flex: 1, backgroundColor: baseColors.background },
    content: {
      flexGrow: 1,
      paddingHorizontal: 26,
      paddingTop: 34,
      paddingBottom: 22,
    },
    brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    themeToggle: {
      width: 46,
      height: 46,
      borderRadius: 23,
      borderWidth: 1,
      borderColor: baseColors.border,
      backgroundColor: baseColors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    mark: {
      width: 42,
      height: 42,
      backgroundColor: baseColors.primary,
      borderRadius: 15,
      alignItems: 'center',
      justifyContent: 'center',
    },
    brandName: { fontSize: 18, fontWeight: '700', letterSpacing: 0.2 },
    passportHero: {
      minHeight: 175,
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: spacing.large,
      marginBottom: spacing.small,
      overflow: 'hidden',
      borderRadius: radius.large,
      backgroundColor: baseColors.primary,
      padding: spacing.medium,
    },
    heroRoute: {
      position: 'absolute',
      width: 130,
      height: 130,
      borderRadius: 65,
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: baseColors.secondary,
      right: 5,
      top: 18,
    },
    passportCover: {
      width: 92,
      height: 128,
      borderWidth: 1,
      borderColor: baseColors.secondary,
      borderRadius: 11,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: baseColors.primary,
      transform: [{ rotate: '-5deg' }],
    },
    passportEmblem: {
      width: 46,
      height: 46,
      borderRadius: 23,
      borderWidth: 1,
      borderColor: baseColors.accent,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 8,
    },
    passportTitle: { fontSize: 10, fontWeight: '700', letterSpacing: 1.7 },
    passportSubtitle: { fontSize: 6, letterSpacing: 1.1, marginTop: 3 },
    passportRule: {
      width: 34,
      height: 1,
      backgroundColor: baseColors.secondary,
      marginTop: 8,
    },
    heroStamp: {
      position: 'absolute',
      left: 83,
      bottom: 18,
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: baseColors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    heroCopy: { flex: 1, paddingLeft: spacing.medium },
    heroEyebrow: {
      color: baseColors.heroEyebrow,
      fontSize: 9,
      fontWeight: '700',
      letterSpacing: 1.3,
    },
    heroTitle: {
      color: baseColors.surface,
      fontSize: 17,
      lineHeight: 23,
      fontWeight: '700',
      marginTop: 7,
    },
    footer: {
      textAlign: 'center',
      letterSpacing: 1.2,
      marginTop: 'auto',
      paddingTop: 30,
    },
  }),
);
