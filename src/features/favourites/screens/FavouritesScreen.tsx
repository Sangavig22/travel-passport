import { useMemo } from 'react';
import {
  ActivityIndicator,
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
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { useGetCountriesQuery } from '../../countries/api/countriesApi';
import { CountryCard } from '../../countries/components/CountryCard';
import type { Country } from '../../countries/types/country';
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
import { favouriteRemoved } from '../state/favouritesSlice';
import { useTheme } from '../../../theme/ThemeProvider';

type FavouritesNavigation = BottomTabNavigationProp<
  MainTabParamList,
  'Favourites'
> &
  NativeStackNavigationProp<MainStackParamList>;

function CollectionHeader({
  count,
  storageError,
  missingCount,
}: {
  count: number;
  storageError: string | null;
  missingCount: number;
}) {
  return (
    <View>
      <View style={styles.eyebrowRow}>
        <AppIcon name="bookmark" color={colors.secondary} size={15} />
        <AppText style={styles.eyebrow}>YOUR TRAVEL COLLECTION</AppText>
      </View>
      <AppText style={styles.heading}>Places you love</AppText>
      <AppText color={colors.textSecondary} style={styles.subtitle}>
        {count} {count === 1 ? 'country' : 'countries'} saved for the journeys
        ahead.
      </AppText>
      {!!storageError && (
        <View style={styles.notice}>
          <AppIcon name="alert-circle" color={colors.error} size={18} />
          <AppText color={colors.error} style={styles.noticeText}>
            Your changes may not be saved on this device.
          </AppText>
        </View>
      )}
      {missingCount > 0 && (
        <View style={styles.notice}>
          <AppIcon name="alert-circle" color={colors.error} size={18} />
          <AppText color={colors.error} style={styles.noticeText}>
            {missingCount} saved{' '}
            {missingCount === 1 ? 'country is' : 'countries are'} unavailable in
            the country data.
          </AppText>
        </View>
      )}
    </View>
  );
}

function EmptyFavourites({ onExplore }: { onExplore: () => void }) {
  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <AppIcon name="compass" color={colors.primary} size={32} />
        <View style={styles.heartBadge}>
          <AppIcon name="heart" color={colors.surface} size={12} />
        </View>
      </View>
      <AppText style={styles.emptyTitle}>Your passport is waiting!</AppText>
      <AppText color={colors.textSecondary} style={styles.emptyDescription}>
        Save countries you love and build your personal travel collection.
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Explore countries"
        onPress={onExplore}
        style={({ pressed }) => [
          styles.exploreButton,
          pressed && styles.pressed,
        ]}
      >
        <AppIcon name="compass" color={colors.surface} size={18} />
        <AppText color={colors.surface} style={styles.exploreLabel}>
          Explore countries
        </AppText>
      </Pressable>
    </View>
  );
}

function CollectionError({
  onRetry,
  message,
}: {
  onRetry: () => void;
  message: string;
}) {
  return (
    <View style={styles.errorState}>
      <View style={styles.emptyIcon}>
        <AppIcon name="cloud-off" color={colors.primary} size={28} />
      </View>
      <AppText style={styles.emptyTitle}>Your collection couldn’t load</AppText>
      <AppText color={colors.textSecondary} style={styles.emptyDescription}>
        {message}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Retry loading favourites"
        onPress={onRetry}
        style={({ pressed }) => [
          styles.exploreButton,
          pressed && styles.pressed,
        ]}
      >
        <AppIcon name="refresh-cw" color={colors.surface} size={16} />
        <AppText color={colors.surface} style={styles.exploreLabel}>
          Try again
        </AppText>
      </Pressable>
    </View>
  );
}

function MissingFavourite({
  countryCode,
  onRemove,
}: {
  countryCode: string;
  onRemove: () => void;
}) {
  return (
    <View style={styles.missingRow}>
      <View style={styles.missingCopy}>
        <AppIcon name="map-pin" color={colors.secondary} size={17} />
        <AppText style={styles.missingCode}>
          Country code: {countryCode}
        </AppText>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Remove unavailable country ${countryCode} from favourites`}
        onPress={onRemove}
        style={styles.removeMissing}
      >
        <AppIcon name="heart" color={colors.secondary} size={20} />
      </Pressable>
    </View>
  );
}

function CountryLoading() {
  return (
    <View style={styles.loadingState} accessibilityRole="progressbar">
      <ActivityIndicator color={colors.primary} size="large" />
      <AppText color={colors.textSecondary} style={styles.loadingText}>
        Finding your saved countries…
      </AppText>
    </View>
  );
}

export function FavouritesScreen() {
  useTheme();
  const navigation = useNavigation<FavouritesNavigation>();
  const dispatch = useAppDispatch();
  const { countryCodes, isHydrated, persistenceError } = useAppSelector(
    state => state.favourites,
  );
  const {
    data: catalogue,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetCountriesQuery(undefined, {
    skip: !isHydrated || countryCodes.length === 0,
  });
  const data = catalogue?.countries;

  const countryIndex = useMemo(
    () => new Map((data ?? []).map(country => [country.cca3, country])),
    [data],
  );
  const favouriteCountries = useMemo(
    () =>
      [...new Set(countryCodes)].flatMap(code => {
        const country = countryIndex.get(code);
        return country ? [country] : [];
      }),
    [countryCodes, countryIndex],
  );
  const missingCodes = useMemo(
    () => countryCodes.filter(code => !countryIndex.has(code)),
    [countryCodes, countryIndex],
  );

  const openCountry = (country: Country) => {
    navigation.navigate('CountryDetails', { countryCode: country.cca3 });
  };

  if (countryCodes.length > 0 && (isLoading || (!data && isFetching))) {
    return <CountryLoading />;
  }

  if (countryCodes.length > 0 && isError && !data) {
    return (
      <CollectionError
        message="We couldn’t retrieve your saved country details. Check your connection and try again."
        onRetry={() => refetch()}
      />
    );
  }

  if (countryCodes.length === 0) {
    return (
      <View style={styles.screen}>
        <View style={styles.emptyHeader}>
          <AppText style={styles.eyebrow}>YOUR TRAVEL COLLECTION</AppText>
          <AppText style={styles.heading}>Favourites</AppText>
        </View>
        {!!persistenceError && (
          <View style={[styles.notice, styles.storageNotice]}>
            <AppIcon name="alert-circle" color={colors.error} size={18} />
            <AppText color={colors.error} style={styles.noticeText}>
              Saved places could not be restored. New favourites will still
              appear here.
            </AppText>
          </View>
        )}
        <EmptyFavourites onExplore={() => navigation.navigate('Discover')} />
      </View>
    );
  }

  const listHeader = (
    <CollectionHeader
      count={countryCodes.length}
      storageError={persistenceError}
      missingCount={missingCodes.length}
    />
  );

  return (
    <FlatList
      accessibilityLabel="Favourite countries"
      style={styles.screen}
      contentContainerStyle={styles.listContent}
      data={favouriteCountries}
      keyExtractor={country => country.cca3}
      renderItem={({ item }) => (
        <CountryCard
          country={item}
          onPress={() => openCountry(item)}
          isFavourite
          onToggleFavourite={() => dispatch(favouriteRemoved(item.cca3))}
        />
      )}
      ItemSeparatorComponent={ListSeparator}
      ListHeaderComponent={listHeader}
      ListEmptyComponent={
        missingCodes.length > 0 ? (
          <View style={styles.missingList}>
            {missingCodes.map(code => (
              <MissingFavourite
                key={code}
                countryCode={code}
                onRemove={() => dispatch(favouriteRemoved(code))}
              />
            ))}
            <Pressable
              accessibilityRole="button"
              onPress={() => refetch()}
              style={styles.retryTextButton}
            >
              <AppText style={styles.retryLink}>Retry country lookup</AppText>
            </Pressable>
          </View>
        ) : undefined
      }
      ListFooterComponent={
        favouriteCountries.length ? (
          <View style={styles.footerSpace} />
        ) : undefined
      }
      refreshControl={
        <RefreshControl
          refreshing={isFetching && !!data}
          onRefresh={() => refetch().then(() => undefined)}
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
    screen: { flex: 1, backgroundColor: baseColors.background },
    listContent: {
      flexGrow: 1,
      padding: spacing.medium,
      paddingTop: spacing.large,
    },
    emptyHeader: {
      paddingHorizontal: spacing.medium,
      paddingTop: spacing.large,
    },
    eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
    eyebrow: {
      color: baseColors.secondary,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1,
    },
    heading: { fontSize: 29, lineHeight: 35, fontWeight: '700', marginTop: 8 },
    subtitle: {
      fontSize: 14,
      lineHeight: 21,
      marginTop: 4,
      marginBottom: spacing.medium,
    },
    notice: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.small,
      backgroundColor: '#FCE9E5',
      borderRadius: radius.small,
      padding: spacing.small,
      marginBottom: spacing.medium,
    },
    storageNotice: { marginHorizontal: spacing.medium },
    noticeText: { flex: 1, fontSize: 13, lineHeight: 18 },
    emptyState: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.large,
    },
    emptyIcon: {
      width: 76,
      height: 76,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 27,
      backgroundColor: baseColors.primarySoft,
      marginBottom: spacing.medium,
    },
    heartBadge: {
      position: 'absolute',
      right: -4,
      bottom: -2,
      width: 23,
      height: 23,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radius.pill,
      backgroundColor: baseColors.secondary,
      borderWidth: 2,
      borderColor: baseColors.background,
    },
    emptyTitle: { fontSize: 21, fontWeight: '700', textAlign: 'center' },
    emptyDescription: {
      fontSize: 15,
      lineHeight: 22,
      textAlign: 'center',
      marginTop: 8,
      maxWidth: 300,
    },
    exploreButton: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.small,
      backgroundColor: baseColors.primary,
      borderRadius: radius.medium,
      paddingHorizontal: spacing.large,
      marginTop: spacing.large,
    },
    exploreLabel: { fontWeight: '700' },
    errorState: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: baseColors.background,
      padding: spacing.large,
    },
    loadingState: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: baseColors.background,
      padding: spacing.large,
    },
    loadingText: { marginTop: spacing.medium },
    missingList: { gap: spacing.small, paddingTop: spacing.medium },
    missingRow: {
      minHeight: 60,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: baseColors.surface,
      borderWidth: 1,
      borderColor: baseColors.border,
      borderRadius: radius.medium,
      paddingLeft: spacing.medium,
      paddingRight: spacing.small,
    },
    missingCopy: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.small,
    },
    missingCode: { fontWeight: '600' },
    removeMissing: {
      minWidth: 48,
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    retryTextButton: {
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    retryLink: { color: baseColors.primary, fontWeight: '700' },
    separator: { height: 12 },
    footerSpace: { height: 24 },
    pressed: { opacity: 0.82 },
  }),
);
