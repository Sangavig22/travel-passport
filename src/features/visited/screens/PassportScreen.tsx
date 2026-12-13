import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMemo, useState, type ComponentProps } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { AppIcon } from '../../../components/shared/AppIcon';
import { AppText } from '../../../components/shared/AppText';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { useGetCountriesQuery } from '../../countries/api/countriesApi';
import type { Country } from '../../countries/types/country';
import type {
  MainStackParamList,
  MainTabParamList,
} from '../../../navigation/types';
import {
  colors,
  elevation,
  radius,
  spacing,
  createThemedStyles,
  baseColors,
} from '../../../theme/tokens';
import { visitedCountryRemoved } from '../state/visitedSlice';
import { useTheme } from '../../../theme/ThemeProvider';

type PassportNavigation = BottomTabNavigationProp<
  MainTabParamList,
  'Passport'
> &
  NativeStackNavigationProp<MainStackParamList>;
type IconName = ComponentProps<typeof AppIcon>['name'];
const EMPTY_COUNTRIES: Country[] = [];

function CountMetric({
  label,
  count,
  icon = 'check-circle',
}: {
  label: string;
  count: number;
  icon?: IconName;
}) {
  return (
    <View style={styles.countMetric}>
      <View style={styles.countIcon}>
        <AppIcon name={icon} color={colors.primary} size={19} />
      </View>
      <View style={styles.countCopy}>
        <AppText style={styles.count}>{count}</AppText>
        <AppText
          color={colors.textSecondary}
          numberOfLines={2}
          style={styles.countLabel}
        >
          {label}
        </AppText>
      </View>
    </View>
  );
}

function CountSummary({
  visitedCount,
  favouriteCount,
}: {
  visitedCount: number;
  favouriteCount: number;
}) {
  return (
    <View
      accessibilityLabel={`${visitedCount} countries visited, ${favouriteCount} favourites`}
      style={styles.countCard}
      testID="passport-count-summary"
    >
      <CountMetric label="Countries visited" count={visitedCount} />
      <View accessibilityElementsHidden style={styles.countDivider} />
      <CountMetric label="Favourites" count={favouriteCount} icon="heart" />
    </View>
  );
}

function PassportCountryRow({
  country,
  onOpen,
  onRemove,
}: {
  country: Country;
  onOpen: () => void;
  onRemove: () => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const actionLabel = `Unmark ${country.name.common} as visited`;

  return (
    <View style={styles.countryRow}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${country.name.common} details`}
        onPress={onOpen}
        style={({ pressed }) => [styles.countryOpen, pressed && styles.pressed]}
      >
        <View style={styles.flagFrame}>
          {country.flags.png && !imageFailed ? (
            <Image
              source={{ uri: country.flags.png }}
              resizeMode="cover"
              accessibilityLabel={
                country.flags.alt || `Flag of ${country.name.common}`
              }
              onError={() => setImageFailed(true)}
              style={styles.flag}
            />
          ) : (
            <AppIcon name="globe" color={colors.primary} size={21} />
          )}
        </View>
        <View style={styles.countryCopy}>
          <AppText numberOfLines={1} style={styles.countryName}>
            {country.name.common}
          </AppText>
          <AppText
            numberOfLines={1}
            color={colors.textSecondary}
            style={styles.countryMeta}
          >
            {[country.capital?.[0], country.region]
              .filter(Boolean)
              .join(' | ') || country.cca3}
          </AppText>
        </View>
        <AppIcon name="chevron-right" color={colors.textSecondary} size={18} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={actionLabel}
        onPress={onRemove}
        style={({ pressed }) => [
          styles.removeButton,
          pressed && styles.pressed,
        ]}
      >
        <AppIcon name="check-circle" color={colors.success} size={20} />
      </Pressable>
    </View>
  );
}

function CountryCollection({
  title,
  icon,
  countries,
  emptyMessage,
  onOpen,
  onRemove,
}: {
  title: string;
  icon: IconName;
  countries: Country[];
  emptyMessage: string;
  onOpen: (country: Country) => void;
  onRemove: (country: Country) => void;
}) {
  return (
    <View style={styles.collection}>
      <View style={styles.collectionHeading}>
        <View style={styles.collectionIcon}>
          <AppIcon name={icon} color={colors.primary} size={18} />
        </View>
        <View style={styles.collectionCopy}>
          <AppText style={styles.collectionTitle}>{title}</AppText>
          <AppText color={colors.textSecondary} style={styles.collectionCount}>
            {countries.length}{' '}
            {countries.length === 1 ? 'country' : 'countries'}
          </AppText>
        </View>
      </View>
      {countries.length ? (
        <View style={styles.countryList}>
          {countries.map(country => (
            <PassportCountryRow
              key={country.cca3}
              country={country}
              onOpen={() => onOpen(country)}
              onRemove={() => onRemove(country)}
            />
          ))}
        </View>
      ) : (
        <View style={styles.collectionEmpty}>
          <AppText color={colors.textSecondary} style={styles.emptyText}>
            {emptyMessage}
          </AppText>
        </View>
      )}
    </View>
  );
}

export function PassportScreen() {
  useTheme();
  const navigation = useNavigation<PassportNavigation>();
  const dispatch = useAppDispatch();
  const visited = useAppSelector(state => state.visited);
  const favouriteCount = useAppSelector(
    state => new Set(state.favourites.countryCodes).size,
  );
  const {
    data: catalogue,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetCountriesQuery();
  const countries = catalogue?.countries ?? EMPTY_COUNTRIES;
  const countryIndex = useMemo(
    () => new Map(countries.map(country => [country.cca3, country])),
    [countries],
  );
  const visitedCountries = useMemo(
    () =>
      [...new Set(visited.countryCodes)].flatMap(code => {
        const country = countryIndex.get(code);
        return country ? [country] : [];
      }),
    [countryIndex, visited.countryCodes],
  );
  const totalCountries = catalogue?.total ?? 0;
  const visitedCount = visited.countryCodes.length;
  const percentage = totalCountries
    ? Math.min(100, Number(((visitedCount / totalCountries) * 100).toFixed(1)))
    : 0;
  const loadingCatalogue = !catalogue && (isLoading || isFetching);

  const openCountry = (country: Country) => {
    navigation.navigate('CountryDetails', { countryCode: country.cca3 });
  };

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

      <CountSummary
        visitedCount={visitedCount}
        favouriteCount={favouriteCount}
      />

      <View style={styles.progressCard}>
        <View style={styles.progressHeading}>
          <View style={styles.progressCopy}>
            <AppText style={styles.progressTitle}>World explored</AppText>
            <AppText
              color={colors.textSecondary}
              style={styles.progressSubtitle}
            >
              {isLoading
                ? 'Loading the country catalogue...'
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
              Could not load your country collections.
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Retry loading passport countries"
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

      {loadingCatalogue ? (
        <View style={styles.catalogueLoading}>
          <ActivityIndicator color={colors.primary} />
          <AppText color={colors.textSecondary} style={styles.loadingText}>
            Finding your saved countries...
          </AppText>
        </View>
      ) : isError && !catalogue ? (
        <View style={styles.catalogueLoading}>
          <AppText color={colors.textSecondary} style={styles.loadingText}>
            Your saved counts are intact. Country names will appear when the
            catalogue is available.
          </AppText>
        </View>
      ) : (
        <>
          <CountryCollection
            title="Visited countries"
            icon="check-circle"
            countries={visitedCountries}
            emptyMessage="Countries you mark as visited will appear here."
            onOpen={openCountry}
            onRemove={country => dispatch(visitedCountryRemoved(country.cca3))}
          />
        </>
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

const styles = createThemedStyles(
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: baseColors.background },
    content: {
      flexGrow: 1,
      padding: spacing.medium,
      paddingTop: spacing.large,
    },
    headingBlock: { marginBottom: spacing.large },
    eyebrow: {
      color: baseColors.secondary,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1,
    },
    heading: { fontSize: 29, lineHeight: 35, fontWeight: '700', marginTop: 8 },
    intro: { fontSize: 14, lineHeight: 21, marginTop: 5 },
    countCard: {
      minHeight: 88,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: baseColors.surface,
      borderWidth: 1,
      borderColor: baseColors.border,
      borderRadius: radius.medium,
      padding: spacing.medium,
      ...elevation.card,
    },
    countMetric: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.small,
    },
    countDivider: {
      width: StyleSheet.hairlineWidth,
      height: 48,
      marginHorizontal: spacing.small,
      backgroundColor: baseColors.border,
    },
    countIcon: {
      width: 32,
      height: 32,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 11,
      backgroundColor: baseColors.primarySoft,
    },
    countCopy: { flex: 1, minWidth: 0 },
    count: { fontSize: 24, lineHeight: 28, fontWeight: '700' },
    countLabel: { fontSize: 11, lineHeight: 14, marginTop: 1 },
    progressCard: {
      marginTop: spacing.medium,
      padding: spacing.medium,
      backgroundColor: baseColors.surface,
      borderWidth: 1,
      borderColor: baseColors.border,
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
    percentage: { color: baseColors.primary, fontSize: 24, fontWeight: '700' },
    progressTrack: {
      height: 12,
      overflow: 'hidden',
      borderRadius: radius.pill,
      backgroundColor: baseColors.skeleton,
      marginTop: spacing.medium,
    },
    progressFill: {
      height: '100%',
      borderRadius: radius.pill,
      backgroundColor: baseColors.secondary,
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
    retryText: { color: baseColors.primary, fontWeight: '700' },
    storageError: { fontSize: 12, marginTop: spacing.small },
    catalogueLoading: {
      minHeight: 100,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.small,
    },
    loadingText: { fontSize: 13 },
    collection: {
      marginTop: spacing.medium,
      padding: spacing.medium,
      backgroundColor: baseColors.surface,
      borderWidth: 1,
      borderColor: baseColors.border,
      borderRadius: radius.medium,
      ...elevation.card,
    },
    collectionHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.small,
      marginBottom: spacing.small,
    },
    collectionIcon: {
      width: 38,
      height: 38,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 13,
      backgroundColor: baseColors.primarySoft,
    },
    collectionCopy: { flex: 1 },
    collectionTitle: { fontSize: 17, fontWeight: '700' },
    collectionCount: { fontSize: 12, marginTop: 2 },
    countryList: { gap: spacing.small },
    countryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 68,
      borderRadius: radius.small,
      backgroundColor: baseColors.background,
      paddingHorizontal: spacing.small,
    },
    countryOpen: {
      flex: 1,
      minWidth: 0,
      minHeight: 64,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.small,
    },
    flagFrame: {
      width: 48,
      height: 36,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 6,
      backgroundColor: baseColors.primarySoft,
    },
    flag: { width: '100%', height: '100%' },
    countryCopy: { flex: 1, minWidth: 0 },
    countryName: { fontSize: 14, fontWeight: '700' },
    countryMeta: { fontSize: 11, marginTop: 3 },
    removeButton: {
      width: 44,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: spacing.small,
    },
    collectionEmpty: {
      minHeight: 58,
      justifyContent: 'center',
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: baseColors.border,
    },
    emptyText: { fontSize: 13, lineHeight: 19 },
    exploreButton: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.small,
      backgroundColor: baseColors.primary,
      borderRadius: radius.medium,
      paddingHorizontal: spacing.medium,
      marginTop: spacing.large,
      marginBottom: spacing.medium,
    },
    exploreLabel: { flex: 1, fontWeight: '700' },
    pressed: { opacity: 0.84 },
  }),
);
