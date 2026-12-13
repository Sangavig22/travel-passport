import { useMemo, useState, type ReactNode } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { AppIcon } from '../../../components/shared/AppIcon';
import { AppInput } from '../../../components/shared/AppInput';
import { AppText } from '../../../components/shared/AppText';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { useGetCountryByCodeQuery } from '../../countries/api/countriesApi';
import type { Country } from '../../countries/types/country';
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
import {
  curatedAttractions,
  curatedCulture,
  curatedTravelInfo,
  travelChecklist,
  type CuratedAttraction,
  type CuratedFact,
} from '../content/curatedCountryContent';
import {
  useGetCountryTravelContentQuery,
  WIKIMEDIA_USER_AGENT,
  type WikimediaCard as WikimediaTravelCard,
} from '../api/travelContentApi';
import {
  checklistReset,
  checklistTaskToggled,
  journalEntryDeleted,
  journalEntrySaved,
} from '../state/travelSlice';
import type { JournalEntry } from '../services/travelStorage';

type AttractionsProps = NativeStackScreenProps<
  MainStackParamList,
  'Attractions'
>;
type CultureProps = NativeStackScreenProps<MainStackParamList, 'Culture'>;
type GuideProps = NativeStackScreenProps<MainStackParamList, 'TravelGuide'>;
type JournalProps = NativeStackScreenProps<MainStackParamList, 'TravelJournal'>;
const EMPTY_COMPLETED_TASKS: string[] = [];

function useCountry(countryCode: string) {
  return useGetCountryByCodeQuery(countryCode);
}

function CountryBadge({ country }: { country: Country }) {
  return (
    <View style={styles.countryBadge}>
      {country.flags.png ? (
        <Image
          source={{ uri: country.flags.png }}
          accessibilityLabel={
            country.flags.alt || `Flag of ${country.name.common}`
          }
          style={styles.flag}
        />
      ) : (
        <AppIcon name="globe" color={colors.primary} size={22} />
      )}
      <View style={styles.countryBadgeText}>
        <AppText style={styles.countryName}>{country.name.common}</AppText>
        <AppText color={colors.textSecondary}>
          {country.capital?.[0] || 'Capital not listed'}
        </AppText>
      </View>
    </View>
  );
}

function Page({
  title,
  subtitle,
  country,
  children,
}: {
  title: string;
  subtitle: string;
  country: Country;
  children: ReactNode;
}) {
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <AppText style={styles.eyebrow}>TRAVELPASSPORT</AppText>
      <AppText style={styles.heading}>{title}</AppText>
      <AppText color={colors.textSecondary} style={styles.subtitle}>
        {subtitle}
      </AppText>
      <CountryBadge country={country} />
      {children}
    </ScrollView>
  );
}

function CountryUnavailable({
  loading,
  message,
  onRetry,
}: {
  loading: boolean;
  message: string;
  onRetry: () => void;
}) {
  return (
    <View style={styles.state}>
      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <AppIcon name="cloud-off" color={colors.primary} size={30} />
      )}
      <AppText style={styles.stateTitle}>
        {loading ? 'Loading country details' : 'Country details unavailable'}
      </AppText>
      <AppText color={colors.textSecondary} style={styles.stateMessage}>
        {message}
      </AppText>
      {!loading && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Retry loading country details"
          onPress={onRetry}
          style={styles.retry}
        >
          <AppText color={colors.surface} style={styles.buttonLabel}>
            Try again
          </AppText>
        </Pressable>
      )}
    </View>
  );
}

function SourceLink({ fact }: { fact: CuratedFact }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`Source: ${fact.source}`}
      onPress={() => {
        Linking.openURL(fact.sourceUrl).catch(() => undefined);
      }}
      style={styles.sourceLink}
    >
      <AppIcon name="external-link" size={14} color={colors.primary} />
      <AppText style={styles.sourceText}>Source: {fact.source}</AppText>
    </Pressable>
  );
}

function FactCard({
  fact,
  icon = 'book-open',
}: {
  fact: CuratedFact;
  icon?: 'book-open' | 'coffee' | 'calendar' | 'map-pin';
}) {
  return (
    <View style={styles.factCard}>
      <View style={styles.factIcon}>
        <AppIcon name={icon} color={colors.primary} size={19} />
      </View>
      <AppText style={styles.cardTitle}>{fact.title}</AppText>
      <AppText color={colors.textSecondary} style={styles.cardDescription}>
        {fact.description}
      </AppText>
      <SourceLink fact={fact} />
    </View>
  );
}

function DestinationImageFallback({
  countryName,
  loading,
}: {
  countryName: string;
  loading?: boolean;
}) {
  return (
    <View style={styles.attractionImageFallback}>
      <View style={styles.fallbackOrbit}>
        {loading ? (
          <ActivityIndicator
            accessibilityLabel="Loading destination photo"
            accessibilityRole="progressbar"
            color={colors.primary}
            size="large"
          />
        ) : (
          <AppIcon name="map-pin" color={colors.primary} size={34} />
        )}
      </View>
      <AppText style={styles.fallbackCountry}>{countryName}</AppText>
      <AppText color={colors.textSecondary} style={styles.fallbackTitle}>
        {loading ? 'Loading destination photo…' : 'No licensed preview'}
      </AppText>
      {!loading && (
        <AppText color={colors.textSecondary} style={styles.fallbackCaption}>
          Source article and details are below
        </AppText>
      )}
    </View>
  );
}

function AttractionCard({ fact }: { fact: CuratedAttraction }) {
  const [expanded, setExpanded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);

  return (
    <View style={styles.attractionCard}>
      <View style={styles.attractionImageFrame}>
        {!imageFailed ? (
          <>
            <Image
              source={{
                uri: fact.imageUrl,
                headers: {
                  'User-Agent': WIKIMEDIA_USER_AGENT,
                  Accept: 'image/jpeg,image/png,image/webp,*/*;q=0.8',
                },
              }}
              onLoad={() => setImageLoading(false)}
              onError={() => {
                setImageLoading(false);
                setImageFailed(true);
              }}
              accessibilityLabel={`${fact.title}, ${fact.location}`}
              style={styles.attractionImage}
            />
            {imageLoading && (
              <View style={styles.imageLoadingOverlay}>
                <DestinationImageFallback countryName="Japan" loading />
              </View>
            )}
          </>
        ) : (
          <DestinationImageFallback countryName="Japan" />
        )}
        <View style={styles.categoryPill}>
          <AppText style={styles.categoryText}>{fact.category}</AppText>
        </View>
      </View>
      <View style={styles.attractionCopy}>
        <AppText style={styles.attractionLocation}>{fact.location}</AppText>
        <AppText style={styles.attractionTitle}>{fact.title}</AppText>
        <AppText color={colors.textSecondary} style={styles.cardDescription}>
          {fact.description}
        </AppText>
        <View style={styles.famousNote}>
          <AppIcon name="star" color={colors.secondary} size={17} />
          <AppText style={styles.famousText}>{fact.whyFamous}</AppText>
        </View>
        {expanded && (
          <AppText color={colors.textSecondary} style={styles.cardDescription}>
            {fact.additionalInfo}
          </AppText>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${expanded ? 'Hide' : 'Show'} details for ${
            fact.title
          }`}
          accessibilityState={{ expanded }}
          onPress={() => setExpanded(value => !value)}
          style={styles.detailsButton}
        >
          <AppText style={styles.detailsLabel}>
            {expanded ? 'Show less' : 'More details'}
          </AppText>
          <AppIcon
            name={expanded ? 'chevron-up' : 'chevron-down'}
            color={colors.primary}
            size={17}
          />
        </Pressable>
        <SourceLink fact={fact} />
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`Photo by ${fact.imageAuthor}, ${fact.imageLicense}`}
          onPress={() =>
            Linking.openURL(fact.imageSourceUrl).catch(() => undefined)
          }
          style={styles.photoCredit}
        >
          <AppText color={colors.textSecondary} style={styles.photoCreditText}>
            Photo: {fact.imageAuthor} Â· {fact.imageLicense} Â· Wikimedia
            Commons
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}

function WikimediaCardView({ item }: { item: WikimediaTravelCard }) {
  const [expanded, setExpanded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [imageLoading, setImageLoading] = useState(Boolean(item.imageUrl));
  return (
    <View style={styles.attractionCard}>
      <View style={styles.attractionImageFrame}>
        {item.imageUrl && !imageFailed ? (
          <>
            <Image
              source={{
                uri: item.imageUrl,
                headers: {
                  'User-Agent': WIKIMEDIA_USER_AGENT,
                  Accept: 'image/jpeg,image/png,image/webp,*/*;q=0.8',
                },
              }}
              onLoad={() => setImageLoading(false)}
              onError={() => {
                setImageLoading(false);
                setImageFailed(true);
              }}
              accessibilityLabel={`Image for ${item.title}`}
              style={styles.attractionImage}
            />
            {imageLoading && (
              <View style={styles.imageLoadingOverlay}>
                <DestinationImageFallback
                  countryName={item.countryName}
                  loading
                />
              </View>
            )}
          </>
        ) : (
          <DestinationImageFallback countryName={item.countryName} />
        )}
        <View style={styles.categoryPill}>
          <AppText style={styles.categoryText}>{item.countryName}</AppText>
        </View>
      </View>
      <View style={styles.attractionCopy}>
        <AppText style={styles.attractionLocation}>{item.countryName}</AppText>
        <AppText style={styles.attractionTitle}>{item.title}</AppText>
        <AppText color={colors.textSecondary} style={styles.cardDescription}>
          {expanded || item.description.length <= 180
            ? item.description || 'No summary is available for this article.'
            : `${item.description.slice(0, 177).trimEnd()}...`}
        </AppText>
        {item.description.length > 180 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${
              expanded ? 'Show less' : 'Read more about'
            } ${item.title}`}
            onPress={() => setExpanded(value => !value)}
            style={styles.detailsButton}
          >
            <AppText style={styles.detailsLabel}>
              {expanded ? 'Show less' : 'Read more'}
            </AppText>
            <AppIcon
              name={expanded ? 'chevron-up' : 'chevron-down'}
              color={colors.primary}
              size={17}
            />
          </Pressable>
        )}
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`Read ${item.title} on Wikipedia`}
          onPress={() =>
            Linking.openURL(item.articleUrl).catch(() => undefined)
          }
          style={styles.sourceLink}
        >
          <AppIcon name="external-link" size={14} color={colors.primary} />
          <AppText style={styles.sourceText}>Read source article</AppText>
        </Pressable>
        {item.imageUrl &&
        item.imageSourceUrl &&
        item.imageAuthor &&
        item.imageLicense ? (
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`Image by ${item.imageAuthor}, ${item.imageLicense}`}
            onPress={() =>
              Linking.openURL(item.imageSourceUrl!).catch(() => undefined)
            }
            style={styles.photoCredit}
          >
            <AppText
              color={colors.textSecondary}
              style={styles.photoCreditText}
            >
              Image: {item.imageAuthor} Â· {item.imageLicense}
            </AppText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

function ContentSkeleton() {
  return (
    <View
      accessibilityLabel="Loading travel discovery"
      accessibilityRole="progressbar"
    >
      {[0, 1, 2].map(index => (
        <View key={index} style={styles.skeletonCard}>
          <View style={styles.skeletonImage} />
          <View style={styles.skeletonTitle} />
          <View style={styles.skeletonLine} />
          <View style={[styles.skeletonLine, styles.skeletonShortLine]} />
        </View>
      ))}
    </View>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <AppText style={styles.sectionTitle}>{children}</AppText>;
}

function EssentialCard({
  icon,
  label,
  value,
}: {
  icon: 'map-pin' | 'dollar-sign' | 'message-circle';
  label: string;
  value: string;
}) {
  return (
    <View style={styles.essentialCard}>
      <View style={styles.essentialIcon}>
        <AppIcon name={icon} color={colors.primary} size={18} />
      </View>
      <AppText style={styles.essentialLabel}>{label}</AppText>
      <AppText color={colors.textSecondary} style={styles.essentialValue}>
        {value}
      </AppText>
    </View>
  );
}

export function AttractionsScreen({ route }: AttractionsProps) {
  useTheme();
  const {
    data: country,
    isLoading,
    refetch,
  } = useCountry(route.params.countryCode);
  const dynamicQuery = useGetCountryTravelContentQuery(
    {
      countryCode: country?.cca3 ?? route.params.countryCode,
      countryName: country?.name.common ?? '',
    },
    { skip: !country },
  );
  if (!country)
    return (
      <CountryUnavailable
        loading={isLoading}
        message="We need country data to show this guide. Check your connection and try again."
        onRetry={() => {
          refetch();
        }}
      />
    );
  const curated = curatedAttractions[country.cca3] ?? [];
  const dynamicAttractions = dynamicQuery.data?.attractions ?? [];
  const showCuratedFallback =
    dynamicAttractions.length === 0 && curated.length > 0;
  return (
    <Page
      title="Attractions & places"
      subtitle="Explore a few places with information from published tourism and heritage sources."
      country={country}
    >
      <SectionTitle>Popular attractions</SectionTitle>
      {dynamicQuery.isLoading && !dynamicQuery.data ? (
        <ContentSkeleton />
      ) : dynamicQuery.isError && !dynamicQuery.data && !curated.length ? (
        <View style={styles.notice}>
          <AppIcon name="cloud-off" color={colors.primary} size={24} />
          <AppText style={styles.noticeTitle}>Attractions unavailable</AppText>
          <AppText color={colors.textSecondary}>
            We could not retrieve country-specific pages. Check your connection
            and retry.
          </AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Retry loading attractions"
            onPress={dynamicQuery.refetch}
            style={styles.retry}
          >
            <AppText color={colors.surface} style={styles.buttonLabel}>
              Try again
            </AppText>
          </Pressable>
        </View>
      ) : dynamicAttractions.length ? (
        dynamicAttractions.map(item => (
          <WikimediaCardView key={item.id} item={item} />
        ))
      ) : showCuratedFallback ? (
        curated.map(item => <AttractionCard key={item.title} fact={item} />)
      ) : (
        <View style={styles.notice}>
          <AppIcon name="compass" color={colors.primary} size={21} />
          <AppText style={styles.noticeTitle}>
            No reliable attraction pages found
          </AppText>
          <AppText color={colors.textSecondary}>
            Wikipedia did not return pages that could be verified for{' '}
            {country.name.common}. No places have been generated for this
            country.
          </AppText>
        </View>
      )}
    </Page>
  );
}

export function CultureScreen({ route }: CultureProps) {
  useTheme();
  const {
    data: country,
    isLoading,
    refetch,
  } = useCountry(route.params.countryCode);
  const dynamicQuery = useGetCountryTravelContentQuery(
    {
      countryCode: country?.cca3 ?? route.params.countryCode,
      countryName: country?.name.common ?? '',
    },
    { skip: !country },
  );
  if (!country)
    return (
      <CountryUnavailable
        loading={isLoading}
        message="We need country data to show this guide. Check your connection and try again."
        onRetry={() => {
          refetch();
        }}
      />
    );
  const culture = curatedCulture[country.cca3];
  const languages = country.languages ? Object.values(country.languages) : [];
  return (
    <Page
      title="Culture & heritage"
      subtitle="Country facts from the catalogue, with curated learning notes linked to their sources."
      country={country}
    >
      <SectionTitle>Languages</SectionTitle>
      <View style={styles.factCard}>
        <AppIcon name="message-circle" color={colors.primary} size={20} />
        <AppText style={styles.cardTitle}>
          Languages in the country profile
        </AppText>
        <AppText color={colors.textSecondary}>
          {languages.length
            ? languages.join(', ')
            : 'Language data is not available in the country profile.'}
        </AppText>
        <AppText style={styles.dataSource}>
          Source: REST Countries profile
        </AppText>
      </View>
      <SectionTitle>Culture & heritage</SectionTitle>
      {dynamicQuery.isLoading && !dynamicQuery.data ? (
        <ContentSkeleton />
      ) : dynamicQuery.isError && !dynamicQuery.data ? (
        <View style={styles.notice}>
          <AppText style={styles.noticeTitle}>
            Culture pages unavailable
          </AppText>
          <AppText color={colors.textSecondary}>
            We could not retrieve country-specific pages. Retry when connected.
          </AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Retry loading culture pages"
            onPress={dynamicQuery.refetch}
            style={styles.retry}
          >
            <AppText color={colors.surface} style={styles.buttonLabel}>
              Try again
            </AppText>
          </Pressable>
        </View>
      ) : dynamicQuery.data?.culture.length ? (
        dynamicQuery.data.culture.map(item => (
          <WikimediaCardView key={item.id} item={item} />
        ))
      ) : culture ? (
        <View style={styles.notice}>
          <AppText color={colors.textSecondary}>
            No country-specific Wikimedia pages passed the relevance check.
            Showing verified Japan notes below.
          </AppText>
        </View>
      ) : (
        <View style={styles.notice}>
          <AppIcon name="book-open" color={colors.primary} size={21} />
          <AppText style={styles.noticeTitle}>
            No reliable culture pages found
          </AppText>
          <AppText color={colors.textSecondary}>
            We could not verify country-specific culture pages for{' '}
            {country.name.common}. No cultural facts have been generated.
          </AppText>
        </View>
      )}
      {culture ? (
        <>
          <SectionTitle>Traditional food & cuisine</SectionTitle>
          {culture.food.map(fact => (
            <FactCard key={fact.title} fact={fact} icon="coffee" />
          ))}
          <SectionTitle>Festivals & celebrations</SectionTitle>
          {culture.festivals.map(fact => (
            <FactCard key={fact.title} fact={fact} icon="calendar" />
          ))}
          <SectionTitle>Curated heritage notes</SectionTitle>
          {culture.heritage.map(fact => (
            <FactCard key={fact.title} fact={fact} />
          ))}
          <AppText color={colors.textSecondary} style={styles.disclaimer}>
            These are selected learning notes, not a complete account of the
            country’s cultures or communities.
          </AppText>
        </>
      ) : null}
    </Page>
  );
}

function currencySummary(country: Country): string {
  if (!country.currencies || !Object.keys(country.currencies).length)
    return 'Currency data is not available in the country profile.';
  return Object.entries(country.currencies)
    .map(([code, value]) =>
      [value.name, value.symbol, code].filter(Boolean).join(' - '),
    )
    .join(', ');
}

export function TravelGuideScreen({ route }: GuideProps) {
  useTheme();
  const dispatch = useAppDispatch();
  const {
    data: country,
    isLoading,
    refetch,
  } = useCountry(route.params.countryCode);
  const completed = useAppSelector(
    state =>
      state.travel.completedTasks[route.params.countryCode.toUpperCase()] ??
      EMPTY_COMPLETED_TASKS,
  );
  const completedCount = completed.length;
  const remainingCount = Math.max(0, travelChecklist.length - completedCount);
  const checklistProgress = Math.min(
    100,
    Math.round((completedCount / travelChecklist.length) * 100),
  );
  const persistenceError = useAppSelector(
    state => state.travel.persistenceError,
  );
  if (!country)
    return (
      <CountryUnavailable
        loading={isLoading}
        message="We need country data to show this guide. Check your connection and try again."
        onRetry={() => {
          refetch();
        }}
      />
    );
  const languageSummary = country.languages
    ? Object.values(country.languages).join(', ')
    : 'Language data is not available in the country profile.';
  return (
    <Page
      title="Travel guide"
      subtitle="Use country profile details and a practical checklist to prepare your own trip."
      country={country}
    >
      <SectionTitle>Country essentials</SectionTitle>
      <View style={styles.essentialsGrid}>
        <EssentialCard
          icon="map-pin"
          label="Capital"
          value={
            country.capital?.join(', ') || 'Not available in country profile'
          }
        />
        <EssentialCard
          icon="dollar-sign"
          label="Currency"
          value={currencySummary(country)}
        />
        <EssentialCard
          icon="message-circle"
          label="Languages"
          value={languageSummary}
        />
      </View>
      <AppText style={styles.dataSource}>
        Source: REST Countries profile
      </AppText>
      <SectionTitle>Trip preparation checklist</SectionTitle>
      <View style={styles.checklistSummary}>
        <AppText color={colors.textSecondary} style={styles.progressText}>
          {completedCount} done · {remainingCount} remaining · saved on this
          device
        </AppText>
        <AppText style={styles.checklistPercent}>{checklistProgress}%</AppText>
      </View>
      <View
        accessibilityLabel="Checklist completion progress"
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: checklistProgress }}
        style={styles.checklistProgressTrack}
      >
        <View
          style={[
            styles.checklistProgressFill,
            { width: `${checklistProgress}%` },
          ]}
        />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Reset travel checklist"
        disabled={!completedCount}
        onPress={() =>
          Alert.alert(
            'Reset this checklist?',
            `Clear completed preparation items for ${country.name.common}?`,
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Reset',
                style: 'destructive',
                onPress: () => dispatch(checklistReset(country.cca3)),
              },
            ],
          )
        }
        style={[styles.resetButton, !completedCount && styles.disabledButton]}
      >
        <AppIcon name="rotate-ccw" color={colors.primary} size={16} />
        <AppText style={styles.resetLabel}>Reset checklist</AppText>
      </Pressable>
      <View style={styles.checklist}>
        {travelChecklist.map(task => {
          const checked = completed.includes(task.id);
          return (
            <Pressable
              key={task.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked }}
              onPress={() =>
                dispatch(
                  checklistTaskToggled({
                    countryCode: country.cca3,
                    taskId: task.id,
                  }),
                )
              }
              style={styles.checkRow}
            >
              <View
                style={[styles.checkBox, checked && styles.checkBoxSelected]}
              >
                {checked && (
                  <AppIcon name="check" size={15} color={colors.surface} />
                )}
              </View>
              <AppText style={styles.checkLabel}>{task.label}</AppText>
            </Pressable>
          );
        })}
      </View>
      <SectionTitle>Getting around</SectionTitle>
      {curatedTravelInfo[country.cca3]?.length ? (
        curatedTravelInfo[country.cca3].map(fact => (
          <FactCard key={fact.title} fact={fact} icon="map-pin" />
        ))
      ) : (
        <View style={styles.notice}>
          <AppText color={colors.textSecondary}>
            We do not have a verified transport overview for{' '}
            {country.name.common}. Check current details with official transport
            operators; fares and service schedules are not provided here.
          </AppText>
        </View>
      )}
      <SectionTitle>General preparation</SectionTitle>
      <View style={styles.notice}>
        <AppText style={styles.cardDescription}>
          Confirm entry requirements and travel advice with official government
          sources for your nationality and travel dates. This guide does not
          provide visa, safety, weather, price, or restriction advice.
        </AppText>
      </View>
      {!!persistenceError && (
        <AppText color={colors.error}>{persistenceError}</AppText>
      )}
    </Page>
  );
}

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00.000Z');
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

export function TravelJournalScreen({ route }: JournalProps) {
  useTheme();
  const dispatch = useAppDispatch();
  const {
    data: country,
    isLoading,
    refetch,
  } = useCountry(route.params.countryCode);
  const entries = useAppSelector(state => state.travel.journalEntries);
  const persistenceError = useAppSelector(
    state => state.travel.persistenceError,
  );
  const countryCode = route.params.countryCode.toUpperCase();
  const countryEntries = useMemo(
    () =>
      entries
        .filter(entry => entry.countryCode === countryCode)
        .sort((left, right) =>
          right.visitedDate.localeCompare(left.visitedDate),
        ),
    [entries, countryCode],
  );
  const [note, setNote] = useState('');
  const [visitedDate, setVisitedDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [rating, setRating] = useState(5);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');
  const [feedback, setFeedback] = useState('');
  if (!country)
    return (
      <CountryUnavailable
        loading={isLoading}
        message="We need country data to open your journal. Check your connection and try again."
        onRetry={() => {
          refetch();
        }}
      />
    );

  const resetForm = () => {
    setNote('');
    setVisitedDate(new Date().toISOString().slice(0, 10));
    setRating(5);
    setEditingId(null);
  };
  const saveEntry = () => {
    if (!note.trim()) {
      setFormError('Write a note before saving your memory.');
      return;
    }
    if (!validDate(visitedDate)) {
      setFormError('Enter a real date in YYYY-MM-DD format.');
      return;
    }
    const entry: JournalEntry = {
      id: editingId ?? `${country.cca3}-${Date.now()}`,
      countryCode: country.cca3,
      note: note.trim(),
      visitedDate,
      rating,
    };
    dispatch(journalEntrySaved(entry));
    setFormError('');
    setFeedback(editingId ? 'Journal entry updated.' : 'Journal entry saved.');
    resetForm();
  };
  const editEntry = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setNote(entry.note);
    setVisitedDate(entry.visitedDate);
    setRating(entry.rating);
    setFeedback('');
  };
  const confirmDelete = (entry: JournalEntry) =>
    Alert.alert(
      'Delete journal entry?',
      'This private memory will be removed from this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            dispatch(journalEntryDeleted(entry.id));
            setFeedback('Journal entry deleted.');
            if (editingId === entry.id) resetForm();
          },
        },
      ],
    );

  return (
    <Page
      title="My travel journal"
      subtitle="Keep private memories from your own trips on this device."
      country={country}
    >
      <SectionTitle>{editingId ? 'Edit memory' : 'Add a memory'}</SectionTitle>
      <AppInput
        accessibilityLabel="Journal note"
        multiline
        value={note}
        onChangeText={setNote}
        placeholder="What would you like to remember?"
        textAlignVertical="top"
        style={styles.noteInput}
      />
      <AppInput
        accessibilityLabel="Visited date"
        value={visitedDate}
        onChangeText={setVisitedDate}
        placeholder="YYYY-MM-DD"
        autoCapitalize="none"
      />
      <AppText style={styles.ratingLabel}>
        Your personal experience rating
      </AppText>
      <View style={styles.ratingRow}>
        {[1, 2, 3, 4, 5].map(value => (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityLabel={`Rate ${value} out of 5`}
            accessibilityState={{ selected: rating === value }}
            onPress={() => setRating(value)}
            style={styles.ratingButton}
          >
            <AppIcon
              name="star"
              size={20}
              color={rating >= value ? colors.secondary : colors.border}
            />
          </Pressable>
        ))}
      </View>
      {!!formError && (
        <AppText color={colors.error} style={styles.formMessage}>
          {formError}
        </AppText>
      )}
      {!!feedback && (
        <AppText color={colors.success} style={styles.formMessage}>
          {feedback}
        </AppText>
      )}
      {!!persistenceError && (
        <AppText color={colors.error} style={styles.formMessage}>
          {persistenceError}
        </AppText>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          editingId ? 'Save journal changes' : 'Save journal entry'
        }
        onPress={saveEntry}
        style={styles.primaryButton}
      >
        <AppText color={colors.surface} style={styles.buttonLabel}>
          {editingId ? 'Save changes' : 'Save memory'}
        </AppText>
      </Pressable>
      {editingId && (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            resetForm();
            setFormError('');
          }}
          style={styles.cancelButton}
        >
          <AppText style={styles.cancelLabel}>Cancel editing</AppText>
        </Pressable>
      )}
      <SectionTitle>Your memories ({countryEntries.length})</SectionTitle>
      {countryEntries.length ? (
        countryEntries.map(entry => (
          <View key={entry.id} style={styles.entryCard}>
            <View style={styles.entryHeading}>
              <View style={styles.entryCountry}>
                {country.flags.png ? (
                  <Image
                    source={{ uri: country.flags.png }}
                    accessibilityLabel={
                      country.flags.alt || `Flag of ${country.name.common}`
                    }
                    style={styles.entryFlag}
                  />
                ) : null}
                <View>
                  <AppText style={styles.cardTitle}>
                    {country.name.common}
                  </AppText>
                  <AppText
                    color={colors.textSecondary}
                    style={styles.entryDate}
                  >
                    {entry.visitedDate}
                  </AppText>
                </View>
              </View>
              <View
                accessibilityLabel={`Rating ${entry.rating} out of 5`}
                style={styles.entryRating}
              >
                <AppIcon name="star" size={16} color={colors.secondary} />
                <AppText style={styles.ratingValue}>{entry.rating}/5</AppText>
              </View>
            </View>
            <AppText
              color={colors.textSecondary}
              style={styles.cardDescription}
            >
              {entry.note}
            </AppText>
            <View style={styles.entryActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Edit memory from ${entry.visitedDate}`}
                style={styles.entryActionButton}
                onPress={() => editEntry(entry)}
              >
                <AppText style={styles.sourceText}>Edit</AppText>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Delete memory from ${entry.visitedDate}`}
                style={styles.entryActionButton}
                onPress={() => confirmDelete(entry)}
              >
                <AppText style={styles.deleteText}>Delete</AppText>
              </Pressable>
            </View>
          </View>
        ))
      ) : (
        <View style={styles.journalEmpty}>
          <View style={styles.journalEmptyIcon}>
            <AppIcon name="book-open" color={colors.primary} size={28} />
          </View>
          <AppText style={styles.noticeTitle}>Your story starts here</AppText>
          <AppText color={colors.textSecondary}>
            Add your first {country.name.common} memory above. Your entries stay
            private on this device.
          </AppText>
        </View>
      )}
    </Page>
  );
}

const styles = createThemedStyles(
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: baseColors.background },
    content: { padding: spacing.medium, paddingBottom: spacing.extraLarge },
    eyebrow: {
      color: baseColors.secondary,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1.1,
    },
    heading: {
      color: baseColors.textPrimary,
      fontSize: 27,
      lineHeight: 33,
      fontWeight: '700',
      marginTop: 5,
    },
    subtitle: {
      fontSize: 14,
      lineHeight: 20,
      marginTop: 5,
      marginBottom: spacing.medium,
    },
    countryBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.small,
      backgroundColor: baseColors.surface,
      padding: spacing.small,
      borderRadius: radius.medium,
      borderWidth: 1,
      borderColor: baseColors.border,
      marginBottom: spacing.medium,
    },
    flag: { width: 52, height: 36, resizeMode: 'cover', borderRadius: 4 },
    countryBadgeText: { flex: 1, gap: 2 },
    countryName: { fontSize: 15, fontWeight: '700' },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      marginTop: spacing.medium,
      marginBottom: spacing.small,
    },
    factCard: {
      backgroundColor: baseColors.surface,
      borderWidth: 1,
      borderColor: baseColors.border,
      borderRadius: radius.medium,
      padding: spacing.medium,
      marginBottom: spacing.small,
      gap: spacing.small,
      ...elevation.card,
    },
    attractionCard: {
      overflow: 'hidden',
      backgroundColor: baseColors.surface,
      borderWidth: 1,
      borderColor: baseColors.border,
      borderRadius: radius.medium,
      marginBottom: spacing.medium,
      ...elevation.card,
    },
    attractionImageFrame: {
      height: 190,
      backgroundColor: baseColors.primarySoft,
    },
    attractionImage: { width: '100%', height: '100%', resizeMode: 'cover' },
    imageLoadingOverlay: StyleSheet.absoluteFill,
    attractionImageFallback: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.small,
      padding: spacing.medium,
    },
    fallbackOrbit: {
      width: 64,
      height: 64,
      borderRadius: 32,
      borderWidth: 2,
      borderColor: baseColors.border,
      backgroundColor: baseColors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    fallbackCountry: {
      color: baseColors.secondary,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1,
      textTransform: 'uppercase',
    },
    fallbackTitle: { fontSize: 14, fontWeight: '700', textAlign: 'center' },
    fallbackCaption: { fontSize: 11, textAlign: 'center' },
    categoryPill: {
      position: 'absolute',
      left: spacing.small,
      bottom: spacing.small,
      paddingHorizontal: spacing.small,
      minHeight: 30,
      justifyContent: 'center',
      backgroundColor: baseColors.surface,
      borderRadius: radius.pill,
    },
    categoryText: {
      color: baseColors.primary,
      fontSize: 12,
      fontWeight: '700',
    },
    attractionCopy: { padding: spacing.medium, gap: spacing.small },
    attractionLocation: {
      color: baseColors.secondary,
      fontSize: 12,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    attractionTitle: {
      color: baseColors.textPrimary,
      fontSize: 20,
      lineHeight: 25,
      fontWeight: '700',
    },
    famousNote: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: spacing.small,
      backgroundColor: baseColors.primarySoft,
      borderRadius: radius.small,
      padding: spacing.small,
    },
    famousText: {
      flex: 1,
      color: baseColors.textPrimary,
      fontSize: 13,
      lineHeight: 19,
    },
    detailsButton: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    detailsLabel: { color: baseColors.primary, fontWeight: '700' },
    photoCredit: { minHeight: 36, justifyContent: 'center' },
    photoCreditText: { fontSize: 11, lineHeight: 15 },
    skeletonCard: {
      overflow: 'hidden',
      backgroundColor: baseColors.surface,
      borderRadius: radius.medium,
      marginBottom: spacing.medium,
      paddingBottom: spacing.medium,
    },
    skeletonImage: { height: 165, backgroundColor: baseColors.skeleton },
    skeletonTitle: {
      height: 19,
      width: '62%',
      margin: spacing.medium,
      backgroundColor: baseColors.skeleton,
      borderRadius: radius.small,
    },
    skeletonLine: {
      height: 12,
      width: '86%',
      marginHorizontal: spacing.medium,
      marginBottom: spacing.small,
      backgroundColor: baseColors.skeleton,
      borderRadius: radius.pill,
    },
    skeletonShortLine: { width: '52%' },
    essentialsGrid: { gap: spacing.small },
    essentialCard: {
      backgroundColor: baseColors.surface,
      borderWidth: 1,
      borderColor: baseColors.border,
      borderRadius: radius.medium,
      padding: spacing.medium,
      ...elevation.card,
    },
    essentialIcon: {
      width: 36,
      height: 36,
      borderRadius: radius.small,
      backgroundColor: baseColors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.small,
    },
    essentialLabel: { color: baseColors.textPrimary, fontWeight: '700' },
    essentialValue: { fontSize: 13, lineHeight: 19, marginTop: 3 },
    factIcon: {
      width: 38,
      height: 38,
      borderRadius: 12,
      backgroundColor: baseColors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: baseColors.textPrimary,
    },
    cardDescription: { fontSize: 14, lineHeight: 21 },
    sourceLink: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: 3,
      minHeight: 48,
    },
    sourceText: { color: baseColors.primary, fontSize: 13, fontWeight: '600' },
    dataSource: { color: baseColors.textSecondary, fontSize: 12, marginTop: 3 },
    disclaimer: {
      fontSize: 12,
      lineHeight: 18,
      marginVertical: spacing.medium,
    },
    notice: {
      backgroundColor: baseColors.primarySoft,
      borderRadius: radius.medium,
      padding: spacing.medium,
      gap: spacing.small,
      marginTop: spacing.small,
    },
    noticeTitle: {
      color: baseColors.textPrimary,
      fontWeight: '700',
      fontSize: 16,
    },
    checklistSummary: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.small,
    },
    progressText: { flex: 1, marginBottom: spacing.small },
    checklistPercent: { color: baseColors.primary, fontWeight: '700' },
    checklistProgressTrack: {
      height: 10,
      overflow: 'hidden',
      borderRadius: radius.pill,
      backgroundColor: baseColors.skeleton,
      marginBottom: spacing.medium,
    },
    checklistProgressFill: {
      height: '100%',
      backgroundColor: baseColors.secondary,
      borderRadius: radius.pill,
    },
    resetButton: {
      minHeight: 48,
      alignSelf: 'flex-end',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: spacing.small,
    },
    disabledButton: { opacity: 0.45 },
    resetLabel: { color: baseColors.primary, fontSize: 13, fontWeight: '700' },
    checklist: { gap: spacing.small },
    checkRow: {
      minHeight: 54,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.small,
      backgroundColor: baseColors.surface,
      borderRadius: radius.small,
      paddingHorizontal: spacing.small,
      borderWidth: 1,
      borderColor: baseColors.border,
    },
    checkBox: {
      width: 24,
      height: 24,
      borderWidth: 1,
      borderColor: baseColors.textSecondary,
      borderRadius: 6,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkBoxSelected: {
      backgroundColor: baseColors.primary,
      borderColor: baseColors.primary,
    },
    checkLabel: { flex: 1, fontSize: 14 },
    state: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.large,
      backgroundColor: baseColors.background,
    },
    stateTitle: { fontSize: 18, fontWeight: '700', marginTop: spacing.medium },
    stateMessage: {
      textAlign: 'center',
      lineHeight: 21,
      marginTop: spacing.small,
    },
    retry: {
      minHeight: 48,
      paddingHorizontal: spacing.large,
      borderRadius: radius.medium,
      backgroundColor: baseColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: spacing.large,
    },
    buttonLabel: { fontWeight: '700' },
    noteInput: {
      height: 120,
      paddingTop: spacing.small,
      marginBottom: spacing.small,
    },
    ratingLabel: { marginTop: spacing.small, color: baseColors.textSecondary },
    ratingRow: {
      flexDirection: 'row',
      marginVertical: spacing.small,
      gap: spacing.small,
    },
    ratingButton: {
      minWidth: 48,
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    formMessage: { marginVertical: spacing.small },
    primaryButton: {
      minHeight: 52,
      borderRadius: radius.medium,
      backgroundColor: baseColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: spacing.small,
    },
    cancelButton: {
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cancelLabel: { color: baseColors.primary, fontWeight: '600' },
    entryCard: {
      backgroundColor: baseColors.surface,
      borderRadius: radius.medium,
      borderWidth: 1,
      borderColor: baseColors.border,
      padding: spacing.medium,
      marginBottom: spacing.small,
      ...elevation.card,
    },
    entryHeading: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    entryCountry: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.small,
    },
    entryFlag: { width: 45, height: 32, borderRadius: 4, resizeMode: 'cover' },
    entryDate: { fontSize: 12, marginTop: 2 },
    entryRating: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: baseColors.primarySoft,
      paddingHorizontal: spacing.small,
      paddingVertical: 6,
      borderRadius: radius.pill,
    },
    ratingValue: {
      color: baseColors.textPrimary,
      fontSize: 12,
      fontWeight: '700',
    },
    journalEmpty: {
      alignItems: 'center',
      backgroundColor: baseColors.primarySoft,
      borderRadius: radius.medium,
      padding: spacing.large,
      gap: spacing.small,
    },
    journalEmptyIcon: {
      width: 60,
      height: 60,
      borderRadius: 20,
      backgroundColor: baseColors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    entryActionButton: {
      minWidth: 48,
      minHeight: 48,
      justifyContent: 'center',
    },
    entryActions: {
      flexDirection: 'row',
      gap: spacing.large,
      marginTop: spacing.small,
    },
    deleteText: {
      color: baseColors.error,
      fontSize: 13,
      fontWeight: '600',
      paddingVertical: spacing.small,
    },
  }),
);
