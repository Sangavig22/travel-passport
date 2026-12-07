import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../../../theme/tokens';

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

const styles = StyleSheet.create({
  card: {
    minHeight: 112,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.medium,
    padding: spacing.small,
    gap: spacing.medium,
    borderWidth: 1,
    borderColor: colors.border,
  },
  flag: {
    width: 104,
    height: 88,
    borderRadius: radius.small,
    backgroundColor: colors.skeleton,
  },
  lines: { flex: 1, gap: 9 },
  line: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.skeleton,
  },
  title: { width: '72%', height: 14 },
  subtitle: { width: '54%' },
  tag: { width: '42%' },
});
