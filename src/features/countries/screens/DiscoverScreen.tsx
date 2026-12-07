import { useCallback } from 'react';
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
import type { Country } from '../types/country';
import type {
  MainStackParamList,
  MainTabParamList,
} from '../../../navigation/types';
import { colors, radius, spacing } from '../../../theme/tokens';

type DiscoverNavigation = BottomTabNavigationProp<
  MainTabParamList,
  'Discover'
> &
  NativeStackNavigationProp<MainStackParamList>;

function DiscoverHeader({
  count,
  loading,
}: {
  count?: number;
  loading: boolean;
}) {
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
          <AppIcon name="globe" color={colors.secondary} size={30} />
        </View>
      </View>

      <View style={styles.sectionHeading}>
        <View style={styles.sectionCopy}>
          <AppText style={styles.sectionTitle}>Discover countries</AppText>
          <AppText color={colors.textSecondary} style={styles.sectionSubtitle}>
            {loading
              ? 'Gathering places for your next journey…'
              : count === undefined
              ? 'A world of places to get to know'
              : `${count.toLocaleString('en-US')} ${
                  count === 1 ? 'place' : 'places'
                } to get to know`}
          </AppText>
        </View>
        <View style={styles.countIcon}>
          <AppIcon name="map" color={colors.primary} size={19} />
        </View>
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
  error,
  onRetry,
}: {
  error: boolean;
  onRetry: () => void;
}) {
  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <AppIcon
          name={error ? 'cloud-off' : 'map'}
          color={colors.primary}
          size={28}
        />
      </View>
      <AppText style={styles.emptyTitle}>
        {error ? 'The map is taking a moment' : 'No places to show just yet'}
      </AppText>
      <AppText color={colors.textSecondary} style={styles.emptyBody}>
        {error
          ? 'We couldn’t load country information. Check your connection and try again.'
          : 'There are no countries available right now. Try refreshing in a moment.'}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Retry loading countries"
        onPress={onRetry}
        style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
      >
        <AppIcon name="refresh-cw" color={colors.surface} size={16} />
        <AppText color={colors.surface} style={styles.retryLabel}>
          Try again
        </AppText>
      </Pressable>
    </View>
  );
}

export function DiscoverScreen() {
  const navigation = useNavigation<DiscoverNavigation>();
  const { data, isLoading, isFetching, isError, refetch } =
    useGetCountriesQuery();
  const showLoading = isLoading || (isFetching && !data?.length);

  const openCountry = useCallback(
    (country: Country) => {
      navigation.navigate('CountryDetails', { countryCode: country.cca3 });
    },
    [navigation],
  );

  const renderCountry = useCallback(
    ({ item }: { item: Country }) => (
      <CountryCard country={item} onPress={() => openCountry(item)} />
    ),
    [openCountry],
  );

  const listHeader = (
    <DiscoverHeader count={data?.length} loading={showLoading} />
  );
  const emptyContent = showLoading ? (
    <LoadingState />
  ) : (
    <EmptyState error={isError} onRetry={() => refetch()} />
  );

  return (
    <FlatList
      accessibilityLabel="Country discovery list"
      style={styles.list}
      contentContainerStyle={styles.content}
      data={data ?? []}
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

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: colors.background },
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
    backgroundColor: colors.primary,
  },
  brandName: { fontSize: 11, fontWeight: '700', letterSpacing: 1.05 },
  brandDot: { color: colors.secondary, fontWeight: '700' },
  brandCaption: { fontSize: 10, letterSpacing: 0.75 },
  hero: {
    minHeight: 196,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    backgroundColor: colors.primary,
    borderRadius: radius.large,
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  heroCopy: { flex: 1, zIndex: 1 },
  heroEyebrow: {
    color: colors.heroEyebrow,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.25,
  },
  heroTitle: {
    color: colors.surface,
    fontSize: 34,
    lineHeight: 38,
    fontWeight: '700',
    marginTop: 8,
  },
  heroDescription: {
    color: colors.heroBody,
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
    backgroundColor: 'rgba(255,255,255,0.10)',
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
  countIcon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    backgroundColor: colors.primarySoft,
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
    backgroundColor: colors.primarySoft,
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
    backgroundColor: colors.primary,
    borderRadius: radius.medium,
    paddingHorizontal: 18,
    marginTop: 20,
  },
  retryLabel: { fontWeight: '700' },
  pressed: { opacity: 0.84 },
});
