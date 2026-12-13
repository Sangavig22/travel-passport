import { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { AppIcon } from '../../../components/shared/AppIcon';
import { AppText } from '../../../components/shared/AppText';
import { useGetCountriesQuery } from '../api/countriesApi';
import { CountryCard } from '../components/CountryCard';
import { CountryCardSkeleton } from '../components/CountryCardSkeleton';
import { CountrySearchBar } from '../components/CountrySearchBar';
import { RegionFilterChips } from '../components/RegionFilterChips';
import type { Country } from '../types/country';
import type { CountryRegion } from '../types/region';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { filterCountries } from '../utils/filterCountries';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import {
  favouriteAdded,
  favouriteRemoved,
} from '../../favourites/state/favouritesSlice';
import type {
  MainStackParamList,
  MainTabParamList,
} from '../../../navigation/types';
import {
  colors,
  radius,
  spacing,
  createThemedStyles,
  baseColors,
} from '../../../theme/tokens';
import { useTheme } from '../../../theme/ThemeProvider';

type DiscoverNavigation = BottomTabNavigationProp<
  MainTabParamList,
  'Discover'
> &
  NativeStackNavigationProp<MainStackParamList>;

type DiscoverHeaderProps = {
  totalCount?: number;
  matchCount?: number;
  loading: boolean;
  updatingSearch: boolean;
  query: string;
  onQueryChange: (value: string) => void;
  onClearSearch: () => void;
  region: CountryRegion;
  onSelectRegion: (value: CountryRegion) => void;
  hasFilters: boolean;
  onClearFilters: () => void;
};

function DiscoverHeader({
  totalCount,
  matchCount,
  loading,
  updatingSearch,
  query,
  onQueryChange,
  onClearSearch,
  region,
  onSelectRegion,
  hasFilters,
  onClearFilters,
}: DiscoverHeaderProps) {
  return (
    <View>
      <View style={styles.brandLine}>
        <View style={styles.brandMark}>
          <AppIcon name="compass" color={colors.surface} size={16} />
        </View>
        <AppText style={styles.brandName}>TRAVEL PASSPORT</AppText>
        <AppText style={styles.brandDot}>·</AppText>
        <AppText color={colors.textSecondary} style={styles.brandCaption}>
          YOUR WORLD, OPEN
        </AppText>
      </View>

      <View style={styles.hero}>
        <View style={styles.heroDecoration} />
        <View style={styles.heroCopy}>
          <AppText style={styles.heroEyebrow}>
            A LITTLE CLOSER TO EVERYWHERE
          </AppText>
          <AppText style={styles.heroTitle}>Explore{'\n'}the world.</AppText>
          <AppText style={styles.heroDescription}>
            Find a place that feels new. Learn what makes it extraordinary.
          </AppText>
        </View>
        <View style={styles.heroIcon}>
          <AppIcon name="globe" color={colors.heroDecoration} size={30} />
        </View>
      </View>

      <CountrySearchBar
        value={query}
        onChangeText={onQueryChange}
        onClear={onClearSearch}
      />
      <RegionFilterChips
        selectedRegion={region}
        onSelectRegion={onSelectRegion}
      />

      <View style={styles.sectionHeading}>
        <View style={styles.sectionCopy}>
          <AppText style={styles.sectionTitle}>Discover countries</AppText>
          <AppText color={colors.textSecondary} style={styles.sectionSubtitle}>
            {loading
              ? 'Gathering places for your next journey…'
              : updatingSearch
              ? 'Updating matches…'
              : matchCount === undefined || totalCount === undefined
              ? 'A world of places to get to know'
              : hasFilters
              ? `${matchCount.toLocaleString('en-US')} ${
                  matchCount === 1 ? 'match' : 'matches'
                } · ${totalCount.toLocaleString('en-US')} countries`
              : `${totalCount.toLocaleString('en-US')} ${
                  totalCount === 1 ? 'country' : 'countries'
                } to get to know`}
          </AppText>
        </View>
        {hasFilters ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear all filters"
            onPress={onClearFilters}
            style={styles.clearFiltersButton}
          >
            <AppIcon name="x" color={colors.primary} size={17} />
            <AppText style={styles.clearFiltersLabel}>Clear</AppText>
          </Pressable>
        ) : (
          <View style={styles.countIcon}>
            <AppIcon name="map" color={colors.primary} size={19} />
          </View>
        )}
      </View>
    </View>
  );
}

function LoadingState() {
  return (
    <View
      accessibilityLabel="Loading countries"
      accessibilityRole="progressbar"
      style={styles.stateList}
    >
      <CountryCardSkeleton />
      <CountryCardSkeleton />
      <CountryCardSkeleton />
    </View>
  );
}

function EmptyState({
  mode,
  query,
  region,
  hasFilters,
  onRetry,
  onClearFilters,
}: {
  mode: 'error' | 'datasetEmpty' | 'filtered';
  query: string;
  region: CountryRegion;
  hasFilters: boolean;
  onRetry: () => void;
  onClearFilters: () => void;
}) {
  const error = mode === 'error';
  const filtered = mode === 'filtered';
  const trimmedQuery = query.trim();
  const title = error
    ? 'The map is taking a moment'
    : filtered && trimmedQuery && region !== 'All'
    ? `No matches in ${region}`
    : filtered && trimmedQuery
    ? `No countries match “${trimmedQuery}”`
    : filtered
    ? `No countries found in ${region}`
    : 'No places to show just yet';
  const description = error
    ? 'We couldn’t load country information. Check your connection and try again.'
    : filtered
    ? 'Try changing your search or region, or clear your filters to explore every country.'
    : 'There are no countries available right now. Try refreshing in a moment.';

  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <AppIcon
          name={error ? 'cloud-off' : filtered ? 'search' : 'map'}
          color={colors.primary}
          size={28}
        />
      </View>
      <AppText style={styles.emptyTitle}>{title}</AppText>
      <AppText color={colors.textSecondary} style={styles.emptyBody}>
        {description}
      </AppText>
      {filtered && hasFilters ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear all filters"
          onPress={onClearFilters}
          style={({ pressed }) => [
            styles.retryButton,
            pressed && styles.pressed,
          ]}
        >
          <AppIcon name="x" color={colors.surface} size={16} />
          <AppText color={colors.surface} style={styles.retryLabel}>
            Clear filters
          </AppText>
        </Pressable>
      ) : (
        !filtered && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Retry loading countries"
            onPress={onRetry}
            style={({ pressed }) => [
              styles.retryButton,
              pressed && styles.pressed,
            ]}
          >
            <AppIcon name="refresh-cw" color={colors.surface} size={16} />
            <AppText color={colors.surface} style={styles.retryLabel}>
              Try again
            </AppText>
          </Pressable>
        )
      )}
    </View>
  );
}

export function DiscoverScreen() {
  useTheme();
  const navigation = useNavigation<DiscoverNavigation>();
  const dispatch = useAppDispatch();
  const favouriteCodes = useAppSelector(state => state.favourites.countryCodes);
  const {
    data: catalogue,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetCountriesQuery();
  const data = catalogue?.countries;
  const showLoading = isLoading || (isFetching && !data?.length);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<CountryRegion>('All');
  const debouncedQuery = useDebouncedValue(searchQuery, 350);
  const filteredCountries = useMemo(
    () => filterCountries(data ?? [], debouncedQuery, selectedRegion),
    [data, debouncedQuery, selectedRegion],
  );
  const hasFilters = searchQuery.trim().length > 0 || selectedRegion !== 'All';
  const updatingSearch = searchQuery.trim() !== debouncedQuery.trim();
  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedRegion('All');
  }, []);

  const openCountry = useCallback(
    (country: Country) => {
      navigation.navigate('CountryDetails', { countryCode: country.cca3 });
    },
    [navigation],
  );

  const renderCountry = useCallback(
    ({ item }: { item: Country }) => {
      const isFavourite = favouriteCodes.includes(item.cca3);
      return (
        <CountryCard
          country={item}
          onPress={() => openCountry(item)}
          isFavourite={isFavourite}
          onToggleFavourite={() =>
            dispatch(
              isFavourite
                ? favouriteRemoved(item.cca3)
                : favouriteAdded(item.cca3),
            )
          }
        />
      );
    },
    [dispatch, favouriteCodes, openCountry],
  );

  const listHeader = (
    <DiscoverHeader
      totalCount={data?.length}
      matchCount={filteredCountries.length}
      loading={showLoading}
      updatingSearch={updatingSearch}
      query={searchQuery}
      onQueryChange={setSearchQuery}
      onClearSearch={() => setSearchQuery('')}
      region={selectedRegion}
      onSelectRegion={setSelectedRegion}
      hasFilters={hasFilters}
      onClearFilters={clearFilters}
    />
  );
  const emptyMode =
    isError && !data?.length
      ? 'error'
      : !data?.length
      ? 'datasetEmpty'
      : 'filtered';
  const emptyContent = showLoading ? (
    <LoadingState />
  ) : (
    <EmptyState
      mode={emptyMode}
      query={debouncedQuery}
      region={selectedRegion}
      hasFilters={hasFilters}
      onRetry={() => refetch()}
      onClearFilters={clearFilters}
    />
  );

  return (
    <FlatList
      accessibilityLabel="Country discovery list"
      style={styles.list}
      contentContainerStyle={styles.content}
      data={filteredCountries}
      keyExtractor={country => country.cca3}
      renderItem={renderCountry}
      ItemSeparatorComponent={ListSeparator}
      ListHeaderComponent={listHeader}
      ListEmptyComponent={emptyContent}
      ListFooterComponent={
        data?.length ? <View style={styles.bottomSpace} /> : undefined
      }
      refreshControl={
        <RefreshControl
          refreshing={isFetching && !!data?.length}
          onRefresh={() => {
            refetch().then(() => undefined);
          }}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
    />
  );
}

function ListSeparator() {
  return <View style={styles.separator} />;
}

const styles = createThemedStyles(
  StyleSheet.create({
    list: { flex: 1, backgroundColor: baseColors.background },
    content: { flexGrow: 1, paddingHorizontal: spacing.medium, paddingTop: 12 },
    brandLine: {
      minHeight: 28,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      marginBottom: 14,
    },
    brandMark: {
      width: 25,
      height: 25,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 9,
      backgroundColor: baseColors.primary,
    },
    brandName: { fontSize: 11, fontWeight: '700', letterSpacing: 1.05 },
    brandDot: { color: baseColors.secondary, fontWeight: '700' },
    brandCaption: { fontSize: 10, letterSpacing: 0.75 },
    hero: {
      minHeight: 196,
      flexDirection: 'row',
      alignItems: 'center',
      overflow: 'hidden',
      backgroundColor: baseColors.primary,
      borderRadius: radius.large,
      paddingVertical: 20,
      paddingHorizontal: 20,
    },
    heroCopy: { flex: 1, zIndex: 1 },
    heroEyebrow: {
      color: baseColors.heroEyebrow,
      fontSize: 9,
      fontWeight: '700',
      letterSpacing: 1.25,
    },
    heroTitle: {
      color: baseColors.surface,
      fontSize: 34,
      lineHeight: 38,
      fontWeight: '700',
      marginTop: 8,
    },
    heroDescription: {
      color: baseColors.heroBody,
      fontSize: 13,
      lineHeight: 19,
      marginTop: 8,
      maxWidth: 230,
    },
    heroDecoration: {
      position: 'absolute',
      width: 190,
      height: 190,
      borderRadius: 95,
      right: -74,
      top: -83,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.12)',
      backgroundColor: 'rgba(255,255,255,0.035)',
    },
    heroIcon: {
      width: 56,
      height: 56,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 20,
      backgroundColor: baseColors.heroIconSurface,
      marginLeft: 8,
    },
    sectionHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 26,
      marginBottom: 14,
    },
    sectionCopy: { flex: 1, gap: 4 },
    sectionTitle: { fontSize: 21, fontWeight: '700' },
    sectionSubtitle: { fontSize: 13 },
    clearFiltersButton: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: spacing.small,
      marginLeft: spacing.small,
    },
    clearFiltersLabel: {
      color: baseColors.primary,
      fontSize: 13,
      fontWeight: '700',
    },
    countIcon: {
      width: 42,
      height: 42,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 15,
      backgroundColor: baseColors.primarySoft,
      marginLeft: spacing.small,
    },
    separator: { height: 12 },
    bottomSpace: { height: 24 },
    stateList: { gap: 12, paddingBottom: 24 },
    emptyState: {
      alignItems: 'center',
      paddingHorizontal: spacing.large,
      paddingTop: 42,
      paddingBottom: 36,
    },
    emptyIcon: {
      width: 62,
      height: 62,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 22,
      backgroundColor: baseColors.primarySoft,
      marginBottom: spacing.medium,
    },
    emptyTitle: { fontSize: 19, fontWeight: '700', textAlign: 'center' },
    emptyBody: {
      textAlign: 'center',
      fontSize: 14,
      lineHeight: 21,
      marginTop: 8,
    },
    retryButton: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: baseColors.primary,
      borderRadius: radius.medium,
      paddingHorizontal: 18,
      marginTop: 20,
    },
    retryLabel: { fontWeight: '700' },
    pressed: { opacity: 0.84 },
  }),
);
