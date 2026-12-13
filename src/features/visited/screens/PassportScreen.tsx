import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { AppIcon } from '../../../components/shared/AppIcon';
import { AppText } from '../../../components/shared/AppText';
import { useAppSelector } from '../../../app/hooks';
import { useGetCountriesQuery } from '../../countries/api/countriesApi';
import type { MainTabParamList } from '../../../navigation/types';
import { colors, elevation, radius, spacing } from '../../../theme/tokens';

function CountCard({
  label,
  count,
  icon,
}: {
  label: string;
  count: number;
  icon: 'check-circle' | 'heart';
}) {
  return (
    <View style={styles.countCard}>
      <View style={styles.countIcon}>
        <AppIcon name={icon} color={colors.primary} size={19} />
      </View>
      <AppText style={styles.count}>{count}</AppText>
      <AppText color={colors.textSecondary} style={styles.countLabel}>
        {label}
      </AppText>
    </View>
  );
}

export function PassportScreen() {
  const navigation =
    useNavigation<BottomTabNavigationProp<MainTabParamList, 'Passport'>>();
  const visited = useAppSelector(state => state.visited);
  const favouritesCount = useAppSelector(
    state => state.favourites.countryCodes.length,
  );
  const {
    data: catalogue,
    isLoading,
    isError,
    refetch,
  } = useGetCountriesQuery();
  const totalCountries = catalogue?.total ?? 0;
  const visitedCount = visited.countryCodes.length;
  const percentage = totalCountries
    ? Math.min(100, Number(((visitedCount / totalCountries) * 100).toFixed(1)))
    : 0;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      accessibilityLabel="My Travel Passport"
    >
      <View style={styles.headingBlock}>
        <AppText style={styles.eyebrow}>YOUR JOURNEY, COLLECTED</AppText>
        <AppText style={styles.heading}>My Travel Passport</AppText>
        <AppText color={colors.textSecondary} style={styles.intro}>
          Keep track of the places you have explored.
        </AppText>
      </View>

      <View style={styles.countRow}>
        <CountCard
          label="Countries visited"
          count={visitedCount}
          icon="check-circle"
        />
        <CountCard
          label="Saved favourites"
          count={favouritesCount}
          icon="heart"
        />
      </View>

      <View style={styles.progressCard}>
        <View style={styles.progressHeading}>
          <View style={styles.progressCopy}>
            <AppText style={styles.progressTitle}>World explored</AppText>
            <AppText
              color={colors.textSecondary}
              style={styles.progressSubtitle}
            >
              {isLoading
                ? 'Loading the country catalogue?'
                : totalCountries
                ? `${visitedCount} of ${totalCountries} countries`
                : 'Country total is unavailable'}
            </AppText>
          </View>
          <AppText style={styles.percentage}>
            {totalCountries ? `${percentage}%` : '?'}
          </AppText>
        </View>
        <View
          accessibilityLabel="World exploration progress"
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: 100, now: percentage }}
          style={styles.progressTrack}
        >
          <View style={[styles.progressFill, { width: `${percentage}%` }]} />
        </View>
        {isLoading && (
          <ActivityIndicator
            accessibilityLabel="Loading countries"
            color={colors.primary}
            style={styles.loader}
          />
        )}
        {isError && !catalogue && (
          <View style={styles.errorRow}>
            <AppText color={colors.error} style={styles.errorText}>
              Could not load the country total.
            </AppText>
            <Pressable
              accessibilityRole="button"
              onPress={() => refetch()}
              style={styles.retryButton}
            >
              <AppText style={styles.retryText}>Retry</AppText>
            </Pressable>
          </View>
        )}
        {!!visited.persistenceError && (
          <AppText color={colors.error} style={styles.storageError}>
            {visited.persistenceError}
          </AppText>
        )}
      </View>

      {visitedCount === 0 && (
        <View style={styles.emptyCard}>
          <AppIcon name="map" color={colors.primary} size={25} />
          <AppText style={styles.emptyTitle}>Your passport is ready</AppText>
          <AppText color={colors.textSecondary} style={styles.emptyText}>
            Open a country and mark it visited to start your travel record.
          </AppText>
        </View>
      )}

      <Pressable
        accessibilityRole="button"
        onPress={() => navigation.navigate('Discover')}
        style={({ pressed }) => [
          styles.exploreButton,
          pressed && styles.pressed,
        ]}
      >
        <AppIcon name="compass" color={colors.surface} size={18} />
        <AppText color={colors.surface} style={styles.exploreLabel}>
          Explore countries
        </AppText>
        <AppIcon name="arrow-right" color={colors.surface} size={18} />
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, padding: spacing.medium, paddingTop: spacing.large },
  headingBlock: { marginBottom: spacing.large },
  eyebrow: {
    color: colors.secondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  heading: { fontSize: 29, lineHeight: 35, fontWeight: '700', marginTop: 8 },
  intro: { fontSize: 14, lineHeight: 21, marginTop: 5 },
  countRow: { flexDirection: 'row', gap: spacing.small },
  countCard: {
    flex: 1,
    minHeight: 132,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.medium,
    padding: spacing.medium,
    ...elevation.card,
  },
  countIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: colors.primarySoft,
  },
  count: { fontSize: 26, lineHeight: 31, fontWeight: '700', marginTop: 10 },
  countLabel: { fontSize: 12, marginTop: 2 },
  progressCard: {
    marginTop: spacing.medium,
    padding: spacing.medium,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.medium,
    ...elevation.card,
  },
  progressHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.small,
  },
  progressCopy: { flex: 1 },
  progressTitle: { fontSize: 17, fontWeight: '700' },
  progressSubtitle: { fontSize: 13, marginTop: 4 },
  percentage: { color: colors.primary, fontSize: 24, fontWeight: '700' },
  progressTrack: {
    height: 12,
    overflow: 'hidden',
    borderRadius: radius.pill,
    backgroundColor: colors.skeleton,
    marginTop: spacing.medium,
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.secondary,
  },
  loader: { alignSelf: 'flex-start', marginTop: spacing.small },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.small,
  },
  errorText: { flex: 1, fontSize: 12 },
  retryButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  retryText: { color: colors.primary, fontWeight: '700' },
  storageError: { fontSize: 12, marginTop: spacing.small },
  emptyCard: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.medium,
    padding: spacing.large,
    marginTop: spacing.medium,
  },
  emptyTitle: { fontSize: 17, fontWeight: '700', marginTop: spacing.small },
  emptyText: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 5,
  },
  exploreButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.small,
    backgroundColor: colors.primary,
    borderRadius: radius.medium,
    paddingHorizontal: spacing.medium,
    marginTop: 'auto',
    marginBottom: spacing.medium,
  },
  exploreLabel: { flex: 1, fontWeight: '700' },
  pressed: { opacity: 0.84 },
});
