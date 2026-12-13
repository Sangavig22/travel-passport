import { StyleSheet, View } from 'react-native';
import {
  radius,
  spacing,
  createThemedStyles,
  baseColors,
} from '../../../theme/tokens';

export function CountryCardSkeleton() {
  return (
    <View style={styles.card} accessibilityLabel="Loading country" accessible>
      <View style={styles.flag} />
      <View style={styles.lines}>
        <View style={[styles.line, styles.title]} />
        <View style={[styles.line, styles.subtitle]} />
        <View style={[styles.line, styles.tag]} />
      </View>
    </View>
  );
}

const styles = createThemedStyles(
  StyleSheet.create({
    card: {
      minHeight: 112,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: baseColors.surface,
      borderRadius: radius.medium,
      padding: spacing.small,
      gap: spacing.medium,
      borderWidth: 1,
      borderColor: baseColors.border,
    },
    flag: {
      width: 104,
      height: 88,
      borderRadius: radius.small,
      backgroundColor: baseColors.skeleton,
    },
    lines: { flex: 1, gap: 9 },
    line: {
      height: 10,
      borderRadius: radius.pill,
      backgroundColor: baseColors.skeleton,
    },
    title: { width: '72%', height: 14 },
    subtitle: { width: '54%' },
    tag: { width: '42%' },
  }),
);
