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
import { colors, elevation, radius, spacing } from '../../../theme/tokens';
import {
  curatedAttractions,
  curatedCulture,
  curatedTravelInfo,
  travelChecklist,
  type CuratedFact,
} from '../content/curatedCountryContent';
import {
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

function SectionTitle({ children }: { children: ReactNode }) {
  return <AppText style={styles.sectionTitle}>{children}</AppText>;
}

export function AttractionsScreen({ route }: AttractionsProps) {
  const {
    data: country,
    isLoading,
    refetch,
  } = useCountry(route.params.countryCode);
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
  const attractions = curatedAttractions[country.cca3] ?? [];
  return (
    <Page
      title="Attractions & places"
      subtitle="Explore a few places with information from published tourism and heritage sources."
      country={country}
    >
      {attractions.length ? (
        attractions.map(item => (
          <FactCard
            key={item.title}
            fact={item}
            icon={item.icon === 'home' ? 'book-open' : 'map-pin'}
          />
        ))
      ) : (
        <View style={styles.notice}>
          <AppIcon name="compass" color={colors.primary} size={21} />
          <AppText style={styles.noticeTitle}>
            More place guides are coming soon
          </AppText>
          <AppText color={colors.textSecondary}>
            We do not have a verified attractions guide for{' '}
            {country.name.common} yet. No places have been generated for this
            country.
          </AppText>
        </View>
      )}
    </Page>
  );
}

export function CultureScreen({ route }: CultureProps) {
  const {
    data: country,
    isLoading,
    refetch,
  } = useCountry(route.params.countryCode);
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
          <SectionTitle>Culture & heritage</SectionTitle>
          {culture.heritage.map(fact => (
            <FactCard key={fact.title} fact={fact} />
          ))}
          <AppText color={colors.textSecondary} style={styles.disclaimer}>
            These are selected learning notes, not a complete account of the
            country’s cultures or communities.
          </AppText>
        </>
      ) : (
        <View style={styles.notice}>
          <AppIcon name="book-open" color={colors.primary} size={21} />
          <AppText style={styles.noticeTitle}>
            Curated notes are coming soon
          </AppText>
          <AppText color={colors.textSecondary}>
            We do not have source-checked food, festival, or heritage notes for{' '}
            {country.name.common} yet. The country’s available language data is
            shown above.
          </AppText>
        </View>
      )}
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
      <View style={styles.factCard}>
        <AppText style={styles.cardTitle}>Currency</AppText>
        <AppText color={colors.textSecondary}>
          {currencySummary(country)}
        </AppText>
        <AppText style={styles.cardTitle}>Languages</AppText>
        <AppText color={colors.textSecondary}>{languageSummary}</AppText>
        <AppText style={styles.cardTitle}>Capital</AppText>
        <AppText color={colors.textSecondary}>
          {country.capital?.join(', ') ||
            'Capital data is not available in the country profile.'}
        </AppText>
        <AppText style={styles.dataSource}>
          Source: REST Countries profile
        </AppText>
      </View>
      <SectionTitle>Trip preparation checklist</SectionTitle>
      <AppText color={colors.textSecondary} style={styles.progressText}>
        {completedCount} of {travelChecklist.length} complete · saved on this
        device
      </AppText>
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
      )}{' '}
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
    () => entries.filter(entry => entry.countryCode === countryCode),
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
              <AppText style={styles.cardTitle}>{entry.visitedDate}</AppText>
              <AppText color={colors.secondary}>
                {'★'.repeat(entry.rating)}
              </AppText>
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
        <View style={styles.notice}>
          <AppText color={colors.textSecondary}>
            No memories yet for {country.name.common}. Your notes stay private
            on this device.
          </AppText>
        </View>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.medium, paddingBottom: spacing.extraLarge },
  eyebrow: {
    color: colors.secondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
  },
  heading: {
    color: colors.textPrimary,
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
    backgroundColor: colors.surface,
    padding: spacing.small,
    borderRadius: radius.medium,
    borderWidth: 1,
    borderColor: colors.border,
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
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.medium,
    padding: spacing.medium,
    marginBottom: spacing.small,
    gap: spacing.small,
    ...elevation.card,
  },
  factIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  cardDescription: { fontSize: 14, lineHeight: 21 },
  sourceLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
    minHeight: 48,
  },
  sourceText: { color: colors.primary, fontSize: 13, fontWeight: '600' },
  dataSource: { color: colors.textSecondary, fontSize: 12, marginTop: 3 },
  disclaimer: { fontSize: 12, lineHeight: 18, marginVertical: spacing.medium },
  notice: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.medium,
    padding: spacing.medium,
    gap: spacing.small,
    marginTop: spacing.small,
  },
  noticeTitle: { color: colors.textPrimary, fontWeight: '700', fontSize: 16 },
  progressText: { marginBottom: spacing.small },
  checklist: { gap: spacing.small },
  checkRow: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.small,
    backgroundColor: colors.surface,
    borderRadius: radius.small,
    paddingHorizontal: spacing.small,
    borderWidth: 1,
    borderColor: colors.border,
  },
  checkBox: {
    width: 24,
    height: 24,
    borderWidth: 1,
    borderColor: colors.textSecondary,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkLabel: { flex: 1, fontSize: 14 },
  state: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.large,
    backgroundColor: colors.background,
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
    backgroundColor: colors.primary,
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
  ratingLabel: { marginTop: spacing.small, color: colors.textSecondary },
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
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.small,
  },
  cancelButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelLabel: { color: colors.primary, fontWeight: '600' },
  entryCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.medium,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.medium,
    marginBottom: spacing.small,
    ...elevation.card,
  },
  entryHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
    color: colors.error,
    fontSize: 13,
    fontWeight: '600',
    paddingVertical: spacing.small,
  },
});
