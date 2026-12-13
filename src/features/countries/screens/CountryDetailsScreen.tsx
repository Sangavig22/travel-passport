import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
} from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppIcon } from '../../../components/shared/AppIcon';
import { AppText } from '../../../components/shared/AppText';
import { useFavourite } from '../../favourites/hooks/useFavourite';
import { useVisitedCountry } from '../../visited/hooks/useVisitedCountry';
import { useGetCountryByCodeQuery } from '../api/countriesApi';
import type { Country } from '../types/country';
import {
  formatPopulation,
  getCapital,
  getRegion,
} from '../utils/countryFormatting';
import type { MainStackParamList } from '../../../navigation/types';
import {
  colors,
  elevation,
  radius,
  spacing,
  createThemedStyles,
  baseColors,
} from '../../../theme/tokens';
import { useTheme } from '../../../theme/ThemeProvider';

type Props = NativeStackScreenProps<MainStackParamList, 'CountryDetails'>;
type CountryIconName = ComponentProps<typeof AppIcon>['name'];

function recordText(value?: Record<string, string>): string {
  if (!value) return 'Not available';
  const entries = Object.entries(value);
  return entries.length
    ? entries
        .map(([code, name]) => `${name} (${code.toUpperCase()})`)
        .join(', ')
    : 'Not available';
}

function currencyText(value?: Country['currencies']): string {
  if (!value) return 'Not available';
  const entries = Object.entries(value);
  return entries.length
    ? entries
        .map(([code, currency]) =>
          [currency.name, currency.symbol, code].filter(Boolean).join(' · '),
        )
        .join(', ')
    : 'Not available';
}

function dialingText(value?: Country['idd']): string {
  if (!value?.root) return 'Not available';
  const codes = value.suffixes?.map(suffix => `${value.root}${suffix}`);
  return codes?.length ? codes.join(', ') : value.root;
}

function areaText(area?: number): string {
  return area === undefined
    ? 'Not available'
    : `${Math.round(area).toLocaleString('en-US')} km²`;
}

function listText(values?: string[]): string {
  return values?.length ? values.join(', ') : 'Not available';
}

function TravelLink({
  title,
  description,
  icon,
  onPress,
}: {
  title: string;
  description: string;
  icon: CountryIconName;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.travelLink, pressed && styles.pressed]}
    >
      <View style={styles.factIcon}>
        <AppIcon name={icon} color={colors.primary} size={18} />
      </View>
      <View style={styles.travelLinkCopy}>
        <AppText style={styles.travelLinkTitle}>{title}</AppText>
        <AppText
          color={colors.textSecondary}
          style={styles.travelLinkDescription}
        >
          {description}
        </AppText>
      </View>
      <AppIcon name="chevron-right" color={colors.textSecondary} size={19} />
    </Pressable>
  );
}

function DetailSection({
  title,
  rows,
}: {
  title: string;
  rows: Array<{ label: string; value: string; icon: CountryIconName }>;
}) {
  return (
    <View style={styles.section}>
      <AppText style={styles.sectionTitle}>{title}</AppText>
      <View style={styles.sectionCard}>
        {rows.map((row, index) => (
          <View
            key={row.label}
            style={[styles.factRow, index > 0 && styles.factBorder]}
          >
            <View style={styles.factIcon}>
              <AppIcon name={row.icon} color={colors.primary} size={17} />
            </View>
            <View style={styles.factCopy}>
              <AppText variant="caption" color={colors.textSecondary}>
                {row.label}
              </AppText>
              <AppText style={styles.factValue}>{row.value}</AppText>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function CountryHero({ country }: { country: Country }) {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <View style={styles.hero}>
      <View style={styles.flagFrame}>
        {country.flags.png && !imageFailed ? (
          <Image
            source={{ uri: country.flags.png }}
            resizeMode="contain"
            accessibilityLabel={
              country.flags.alt || `Flag of ${country.name.common}`
            }
            onError={() => setImageFailed(true)}
            style={styles.flag}
          />
        ) : (
          <View style={styles.flagFallback}>
            <AppIcon name="globe" color={colors.primary} size={34} />
          </View>
        )}
      </View>
      <View style={styles.nameBlock}>
        <View style={styles.countryHeading}>
          <View style={styles.countryHeadingCopy}>
            <View style={styles.regionPill}>
              <AppText style={styles.regionLabel}>
                {getRegion(country.region)}
              </AppText>
            </View>
            <AppText style={styles.countryName}>{country.name.common}</AppText>
            {!!country.name.official &&
              country.name.official !== country.name.common && (
                <AppText
                  color={colors.textSecondary}
                  style={styles.officialName}
                >
                  {country.name.official}
                </AppText>
              )}
          </View>
          <FavouriteAction countryCode={country.cca3} />
        </View>
      </View>
    </View>
  );
}

function FavouriteAction({ countryCode }: { countryCode: string }) {
  const { isFavourite, toggleFavourite } = useFavourite(countryCode);
  const heartScale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.spring(heartScale, {
        toValue: 1.24,
        useNativeDriver: true,
        speed: 30,
      }),
      Animated.spring(heartScale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 24,
      }),
    ]).start();
  }, [heartScale, isFavourite]);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${isFavourite ? 'Remove' : 'Add'} country ${
        isFavourite ? 'from' : 'to'
      } favourites`}
      accessibilityState={{ selected: isFavourite }}
      onPress={toggleFavourite}
      style={({ pressed }) => [
        styles.favouriteButton,
        isFavourite && styles.favouriteSelected,
        pressed && styles.pressed,
      ]}
    >
      <Animated.View style={{ transform: [{ scale: heartScale }] }}>
        <AppIcon
          name="heart"
          color={isFavourite ? colors.accent : colors.textSecondary}
          size={22}
        />
      </Animated.View>
    </Pressable>
  );
}

function VisitedAction({ countryCode }: { countryCode: string }) {
  const { isVisited, toggleVisited } = useVisitedCountry(countryCode);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        isVisited ? 'Unmark country as visited' : 'Mark country as visited'
      }
      accessibilityState={{ selected: isVisited }}
      onPress={toggleVisited}
      style={({ pressed }) => [
        styles.visitedButton,
        isVisited && styles.visitedSelected,
        pressed && styles.pressed,
      ]}
    >
      <AppIcon
        name={isVisited ? 'check-circle' : 'map-pin'}
        color={colors.primary}
        size={19}
      />
      <AppText style={styles.visitedLabel}>
        {isVisited ? 'Visited' : 'Mark as visited'}
      </AppText>
    </Pressable>
  );
}

export function CountryDetailsScreen({ route, navigation }: Props) {
  useTheme();
  const { countryCode } = route.params;
  const { data, isLoading, isError, refetch } =
    useGetCountryByCodeQuery(countryCode);

  useLayoutEffect(() => {
    if (data?.name.common) navigation.setOptions({ title: data.name.common });
  }, [data?.name.common, navigation]);

  if (isLoading && !data) {
    return (
      <View style={styles.state}>
        <ActivityIndicator color={colors.primary} size="large" />
        <AppText color={colors.textSecondary} style={styles.stateMessage}>
          Gathering details…
        </AppText>
      </View>
    );
  }

  if (!data) {
    return (
      <View style={styles.state}>
        <View style={styles.stateIcon}>
          <AppIcon name="cloud-off" color={colors.primary} size={28} />
        </View>
        <AppText style={styles.stateTitle}>Country details unavailable</AppText>
        <AppText color={colors.textSecondary} style={styles.stateMessage}>
          We couldn’t load this country. Check your connection and try again.
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Retry loading country details"
          onPress={() => refetch()}
          style={({ pressed }) => [
            styles.retryButton,
            pressed && styles.pressed,
          ]}
        >
          <AppIcon name="refresh-cw" color={colors.surface} size={16} />
          <AppText color={colors.surface} style={styles.retryText}>
            Try again
          </AppText>
        </Pressable>
      </View>
    );
  }

  const country = data;
  const coordinates = country.latlng?.length
    ? `${country.latlng[0]}, ${country.latlng[1]}`
    : 'Not available';

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {isError && (
        <View style={styles.refreshNotice}>
          <AppText color={colors.error} style={styles.refreshNoticeText}>
            Showing saved details. Could not refresh this country.
          </AppText>
        </View>
      )}
      <CountryHero country={country} />
      <VisitedAction countryCode={country.cca3} />
      <DetailSection
        title="At a glance"
        rows={[
          {
            label: 'Capital',
            value: getCapital(country.capital),
            icon: 'map-pin',
          },
          { label: 'Region', value: getRegion(country.region), icon: 'globe' },
          {
            label: 'Subregion',
            value: country.subregion || 'Not available',
            icon: 'compass',
          },
          {
            label: 'Population',
            value: formatPopulation(country.population),
            icon: 'users',
          },
          { label: 'Area', value: areaText(country.area), icon: 'maximize-2' },
        ]}
      />
      <DetailSection
        title="Culture & everyday life"
        rows={[
          {
            label: 'Languages',
            value: recordText(country.languages),
            icon: 'message-circle',
          },
          {
            label: 'Currencies',
            value: currencyText(country.currencies),
            icon: 'credit-card',
          },
          {
            label: 'Top-level domain',
            value: listText(country.tld),
            icon: 'at-sign',
          },
        ]}
      />
      <DetailSection
        title="Travel details"
        rows={[
          {
            label: 'Calling codes',
            value: dialingText(country.idd),
            icon: 'phone',
          },
          {
            label: 'Time zones',
            value: listText(country.timezones),
            icon: 'clock',
          },
          {
            label: 'Continents',
            value: listText(country.continents),
            icon: 'globe',
          },
          { label: 'Coordinates', value: coordinates, icon: 'crosshair' },
          {
            label: 'Borders',
            value: listText(country.borders),
            icon: 'share-2',
          },
        ]}
      />
      <DetailSection
        title="Country codes"
        rows={[
          {
            label: 'ISO alpha-2',
            value: country.cca2 || 'Not available',
            icon: 'hash',
          },
          { label: 'ISO alpha-3', value: country.cca3, icon: 'hash' },
        ]}
      />
      <View style={styles.discoverSection}>
        <AppText style={styles.sectionTitle}>Discover more</AppText>
        <TravelLink
          title="Explore attractions"
          description="Places and landmarks"
          icon="map"
          onPress={() =>
            navigation.navigate('Attractions', { countryCode: country.cca3 })
          }
        />
        <TravelLink
          title="Discover culture"
          description="Food, festivals and heritage"
          icon="coffee"
          onPress={() =>
            navigation.navigate('Culture', { countryCode: country.cca3 })
          }
        />
        <TravelLink
          title="Travel guide"
          description="Country essentials and checklist"
          icon="briefcase"
          onPress={() =>
            navigation.navigate('TravelGuide', { countryCode: country.cca3 })
          }
        />
        <TravelLink
          title="My travel journal"
          description="Save a private trip memory"
          icon="book-open"
          onPress={() =>
            navigation.navigate('TravelJournal', { countryCode: country.cca3 })
          }
        />
      </View>
      {country.coatOfArms?.png && (
        <View style={styles.coatSection}>
          <AppText style={styles.sectionTitle}>Coat of arms</AppText>
          <View style={styles.coatCard}>
            <Image
              source={{ uri: country.coatOfArms.png }}
              resizeMode="contain"
              accessibilityLabel={`Coat of arms of ${country.name.common}`}
              style={styles.coatImage}
            />
          </View>
        </View>
      )}
      <AppText
        variant="caption"
        color={colors.textSecondary}
        style={styles.sourceNote}
      >
        Country information provided by REST Countries.
      </AppText>
    </ScrollView>
  );
}

const styles = createThemedStyles(
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: baseColors.background },
    content: { padding: spacing.medium, paddingBottom: spacing.extraLarge },
    hero: {
      overflow: 'hidden',
      backgroundColor: baseColors.surface,
      borderRadius: radius.large,
      borderWidth: 1,
      borderColor: baseColors.border,
      ...elevation.card,
    },
    flagFrame: {
      height: 190,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: baseColors.skeleton,
      padding: spacing.medium,
    },
    flag: { width: '100%', height: '100%' },
    flagFallback: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    nameBlock: { padding: spacing.medium },
    countryHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.small,
    },
    countryHeadingCopy: { flex: 1, minWidth: 0 },
    favouriteButton: {
      minWidth: 48,
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radius.pill,
    },
    favouriteSelected: { backgroundColor: baseColors.primarySoft },
    visitedButton: {
      minHeight: 50,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.small,
      backgroundColor: baseColors.surface,
      borderWidth: 1,
      borderColor: baseColors.border,
      borderRadius: radius.medium,
      marginTop: spacing.medium,
    },
    visitedSelected: {
      backgroundColor: baseColors.primarySoft,
      borderColor: baseColors.primarySoft,
    },
    visitedLabel: { color: baseColors.primary, fontWeight: '700' },
    regionPill: {
      alignSelf: 'flex-start',
      borderRadius: radius.pill,
      backgroundColor: baseColors.primarySoft,
      paddingHorizontal: 11,
      paddingVertical: 5,
    },
    regionLabel: { color: baseColors.primary, fontSize: 12, fontWeight: '700' },
    countryName: {
      fontSize: 29,
      lineHeight: 35,
      fontWeight: '700',
      marginTop: 10,
    },
    officialName: { fontSize: 14, lineHeight: 20, marginTop: 4 },
    discoverSection: { marginTop: spacing.large },
    travelLink: {
      minHeight: 72,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.small,
      backgroundColor: baseColors.surface,
      borderWidth: 1,
      borderColor: baseColors.border,
      borderRadius: radius.medium,
      padding: spacing.small,
      marginBottom: spacing.small,
    },
    travelLinkCopy: { flex: 1 },
    travelLinkTitle: { fontSize: 15, fontWeight: '700' },
    travelLinkDescription: { fontSize: 12, marginTop: 3 },
    section: { marginTop: spacing.large },
    sectionTitle: { fontSize: 19, fontWeight: '700', marginBottom: 10 },
    sectionCard: {
      backgroundColor: baseColors.surface,
      borderWidth: 1,
      borderColor: baseColors.border,
      borderRadius: radius.medium,
      paddingHorizontal: spacing.medium,
    },
    factRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 13,
    },
    factBorder: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: baseColors.border,
    },
    factIcon: {
      width: 36,
      height: 36,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 12,
      backgroundColor: baseColors.primarySoft,
    },
    factCopy: { flex: 1, gap: 3 },
    factValue: { fontSize: 15, lineHeight: 21, fontWeight: '600' },
    coatSection: { marginTop: spacing.large },
    coatCard: {
      minHeight: 150,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: baseColors.surface,
      borderWidth: 1,
      borderColor: baseColors.border,
      borderRadius: radius.medium,
      padding: spacing.medium,
    },
    coatImage: { width: '100%', height: 130 },
    sourceNote: { textAlign: 'center', marginTop: spacing.large },
    state: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: baseColors.background,
      padding: spacing.large,
    },
    stateIcon: {
      width: 62,
      height: 62,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 22,
      backgroundColor: baseColors.primarySoft,
      marginBottom: spacing.medium,
    },
    stateTitle: { fontSize: 19, fontWeight: '700', textAlign: 'center' },
    stateMessage: { textAlign: 'center', lineHeight: 21, marginTop: 8 },
    retryButton: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.small,
      backgroundColor: baseColors.primary,
      borderRadius: radius.medium,
      paddingHorizontal: spacing.medium,
      marginTop: spacing.large,
    },
    retryText: { fontWeight: '700' },
    pressed: { opacity: 0.82 },
    refreshNotice: {
      backgroundColor: '#FCE9E5',
      borderRadius: radius.small,
      padding: spacing.small,
      marginBottom: spacing.medium,
    },
    refreshNoticeText: { fontSize: 13 },
  }),
);
