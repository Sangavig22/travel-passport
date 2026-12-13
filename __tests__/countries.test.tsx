import {
  act,
  fireEvent,
  render,
  renderHook,
} from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import type { ReactElement } from 'react';
import { CountryCard } from '../src/features/countries/components/CountryCard';
import {
  useGetCountriesQuery,
  useGetCountryByCodeQuery,
} from '../src/features/countries/api/countriesApi';
import { DiscoverScreen } from '../src/features/countries/screens/DiscoverScreen';
import { CountryDetailsScreen } from '../src/features/countries/screens/CountryDetailsScreen';
import { FavouritesScreen } from '../src/features/favourites/screens/FavouritesScreen';
import { PassportScreen } from '../src/features/visited/screens/PassportScreen';
import type { Country } from '../src/features/countries/types/country';
import type { CountryRegion } from '../src/features/countries/types/region';
import { useDebouncedValue } from '../src/features/countries/hooks/useDebouncedValue';
import {
  formatPopulation,
  getCapital,
  getRegion,
} from '../src/features/countries/utils/countryFormatting';
import {
  parseCountries,
  parseCountry,
  parseCountryDetails,
} from '../src/features/countries/utils/countryParsing';
import { filterCountries } from '../src/features/countries/utils/filterCountries';
import favouritesReducer, {
  hydrateFavourites,
} from '../src/features/favourites/state/favouritesSlice';
import visitedReducer, {
  hydrateVisitedCountries,
} from '../src/features/visited/state/visitedSlice';

const mockNavigate = jest.fn();

jest.mock('../src/features/countries/api/countriesApi', () => ({
  useGetCountriesQuery: jest.fn(),
  useGetCountryByCodeQuery: jest.fn(),
}));

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate }),
}));

const norway: Country = {
  name: { common: 'Norway', official: 'Kingdom of Norway' },
  cca2: 'NO',
  cca3: 'NOR',
  capital: ['Oslo'],
  region: 'Europe',
  subregion: 'Northern Europe',
  population: 5_488_984,
  flags: {
    png: 'https://example.test/no.png',
    alt: 'The Norwegian flag',
  },
};

const discoveryCountries: Country[] = [
  {
    ...norway,
    name: { common: 'Sri Lanka' },
    cca2: 'LK',
    cca3: 'LKA',
    capital: ['Sri Jayawardenepura Kotte'],
    region: 'Asia',
  },
  {
    ...norway,
    name: { common: 'Japan' },
    cca2: 'JP',
    cca3: 'JPN',
    capital: ['Tokyo'],
    region: 'Asia',
  },
  {
    ...norway,
    name: { common: 'France' },
    cca2: 'FR',
    cca3: 'FRA',
    capital: ['Paris'],
    region: 'Europe',
  },
  {
    ...norway,
    name: { common: 'India' },
    cca2: 'IN',
    cca3: 'IND',
    capital: ['New Delhi'],
    region: 'Asia',
  },
  {
    ...norway,
    name: { common: 'Namibia' },
    cca2: 'NA',
    cca3: 'NAM',
    capital: ['Windhoek'],
    region: 'Africa',
  },
  {
    ...norway,
    name: { common: 'Canada' },
    cca2: 'CA',
    cca3: 'CAN',
    capital: ['Ottawa'],
    region: 'Americas',
  },
  {
    ...norway,
    name: { common: 'Fiji' },
    cca2: 'FJ',
    cca3: 'FJI',
    capital: ['Suva'],
    region: 'Oceania',
  },
  {
    ...norway,
    name: { common: 'Antarctica' },
    cca2: 'AQ',
    cca3: 'ATA',
    capital: undefined,
    region: 'Antarctic',
  },
];

const query = jest.mocked(useGetCountriesQuery);
const detailsQuery = jest.mocked(useGetCountryByCodeQuery);

function queryResult(overrides: Record<string, unknown> = {}) {
  return {
    data: undefined,
    isLoading: false,
    isFetching: false,
    isError: false,
    refetch: jest.fn(),
    ...overrides,
  } as never;
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('country response parsing', () => {
  test('parses the fields used by a country card', () => {
    expect(
      parseCountry({
        ...norway,
        coatOfArms: { png: 'https://example.test/coat.png' },
      }),
    ).toEqual({
      ...norway,
      coatOfArms: {
        png: 'https://example.test/coat.png',
        svg: undefined,
      },
    });
  });

  test('keeps optional fields safe and rejects malformed response shapes', () => {
    expect(
      parseCountry({
        name: { common: 'Nauru' },
        cca3: 'NRU',
        capital: null,
        region: null,
        flags: null,
      }),
    ).toMatchObject({ name: { common: 'Nauru' }, cca3: 'NRU', flags: {} });
    expect(() =>
      parseCountries([{ name: { common: 'Missing code' } }]),
    ).toThrow('Country service returned invalid country data.');
    expect(
      parseCountries([{ name: { common: 'Missing code' } }, norway]),
    ).toHaveLength(1);
    expect(() => parseCountries({ results: [] })).toThrow(
      'Country service returned an unexpected response.',
    );
    expect(parseCountryDetails([norway])).toMatchObject({ cca3: 'NOR' });
  });

  test('parses detail-only languages, currencies, codes, and maps defensively', () => {
    expect(
      parseCountry({
        ...norway,
        currencies: { NOK: { name: 'Norwegian krone', symbol: 'kr' } },
        languages: { nor: 'Norwegian', malformed: 42 },
        idd: { root: '+4', suffixes: ['7'] },
        area: 385207,
        latlng: [62, 10, 'invalid'],
        maps: {
          googleMaps: 'https://maps.example.test/norway',
          invalid: 1,
        },
      }),
    ).toMatchObject({
      currencies: { NOK: { name: 'Norwegian krone', symbol: 'kr' } },
      languages: { nor: 'Norwegian' },
      idd: { root: '+4', suffixes: ['7'] },
      area: 385207,
      latlng: [62, 10],
      maps: { googleMaps: 'https://maps.example.test/norway' },
    });
  });
});

describe('country presentation helpers', () => {
  test('formats population and provides fallbacks for missing values', () => {
    expect(formatPopulation(1_000)).toBe('1,000');
    expect(formatPopulation(1_400_000)).toBe('1.4 million');
    expect(formatPopulation(1_400_000_000)).toBe('1.4 billion');
    expect(formatPopulation()).toBe('Population unavailable');
    expect(getCapital(undefined)).toBe('Capital not listed');
    expect(getRegion('  ')).toBe('Region unavailable');
  });
});

describe('local country search and region filtering', () => {
  const matches = (search: string, region: CountryRegion) =>
    filterCountries(discoveryCountries, search, region).map(
      country => country.name.common,
    );

  test('matches country names normally, without case or surrounding-space sensitivity', () => {
    expect(matches('France', 'All')).toEqual(['France']);
    expect(matches('fRaNcE', 'All')).toEqual(['France']);
    expect(matches('  France  ', 'All')).toEqual(['France']);
  });

  test('an empty query and All region return every country', () => {
    expect(matches('', 'All')).toHaveLength(discoveryCountries.length);
  });

  test('filters by region and returns all regions when All is selected', () => {
    expect(matches('', 'Asia')).toEqual(['Sri Lanka', 'Japan', 'India']);
    expect(matches('', 'Africa')).toEqual(['Namibia']);
    expect(matches('', 'All')).toContain('Antarctica');
  });

  test.each([
    ['Sri Lanka', 'Asia', ['Sri Lanka']],
    ['Japan', 'Europe', []],
    ['France', 'Europe', ['France']],
    ['India', 'Africa', []],
  ] as Array<[string, CountryRegion, string[]]>)(
    'combines the %s search with the %s region',
    (search, region, expected) => {
      expect(matches(search, region)).toEqual(expected);
    },
  );

  test('returns no matches for unknown names or empty regions', () => {
    expect(matches('Atlantis', 'All')).toEqual([]);
    expect(filterCountries([discoveryCountries[2]], '', 'Asia')).toEqual([]);
    expect(matches('Namibia', 'Europe')).toEqual([]);
  });

  test('clearing search preserves the selected region; clearing all restores all countries', () => {
    expect(matches('', 'Europe')).toEqual(['France']);
    expect(matches('', 'All')).toHaveLength(discoveryCountries.length);
  });
});

describe('search debounce', () => {
  afterEach(() => jest.useRealTimers());

  test('waits 350 ms and cancels an outdated timer when text changes', () => {
    jest.useFakeTimers();
    const { result, rerender } = renderHook(
      ({ value }: { value: string }) => useDebouncedValue(value, 350),
      { initialProps: { value: '' } },
    );

    rerender({ value: 'Sri' });
    act(() => jest.advanceTimersByTime(200));
    rerender({ value: 'Sri Lanka' });
    act(() => jest.advanceTimersByTime(349));
    expect(result.current).toBe('');
    act(() => jest.advanceTimersByTime(1));
    expect(result.current).toBe('Sri Lanka');
  });
});

describe('country discovery UI', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  function renderDiscoverScreen() {
    const store = createFavouritesStore();
    const rendered = render(
      <Provider store={store}>
        <DiscoverScreen />
      </Provider>,
    );
    act(() => jest.advanceTimersByTime(100));
    return rendered;
  }

  test('renders country information and opens the country code route', () => {
    const onPress = jest.fn();
    const { getByText, getByRole } = render(
      <CountryCard country={norway} onPress={onPress} />,
    );
    expect(getByText('Norway')).toBeTruthy();
    expect(getByText('Oslo')).toBeTruthy();
    expect(getByText('Europe')).toBeTruthy();
    expect(getByText('5.5 million')).toBeTruthy();
    fireEvent.press(getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('shows loading placeholders instead of an empty state', () => {
    query.mockReturnValue(queryResult({ isLoading: true }));
    const { getByLabelText, queryByText } = renderDiscoverScreen();
    expect(getByLabelText('Loading countries')).toBeTruthy();
    expect(queryByText('No places to show just yet')).toBeNull();
  });

  test('toggles a Discover favourite without opening country details', () => {
    query.mockReturnValue(
      queryResult({ data: { countries: [norway], total: 1 } }),
    );
    const testStore = createFavouritesStore();
    const rendered = render(
      <Provider store={testStore}>
        <DiscoverScreen />
      </Provider>,
    );
    act(() => jest.advanceTimersByTime(100));

    fireEvent.press(
      rendered.getByRole('button', { name: 'Add Norway to favourites' }),
    );
    expect(testStore.getState().favourites.countryCodes).toEqual(['NOR']);
    expect(mockNavigate).not.toHaveBeenCalled();

    fireEvent.press(
      rendered.getByRole('button', { name: 'Remove Norway from favourites' }),
    );
    expect(testStore.getState().favourites.countryCodes).toEqual([]);
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test('shows an empty state when the successful response has no countries', () => {
    query.mockReturnValue(queryResult({ data: { countries: [], total: 0 } }));
    const { getByText, getByRole } = renderDiscoverScreen();
    expect(getByText('No places to show just yet')).toBeTruthy();
    expect(
      getByRole('button', { name: 'Retry loading countries' }),
    ).toBeTruthy();
  });

  test('shows an error retry action and opens details with the ISO country code', () => {
    const refetch = jest.fn();
    query.mockReturnValue(queryResult({ isError: true, refetch }));
    const errorScreen = renderDiscoverScreen();
    fireEvent.press(
      errorScreen.getByRole('button', { name: 'Retry loading countries' }),
    );
    expect(refetch).toHaveBeenCalledTimes(1);

    query.mockReturnValue(
      queryResult({ data: { countries: [norway], total: 1 } }),
    );
    const successScreen = renderDiscoverScreen();
    expect(successScreen.getByText('1 country to get to know')).toBeTruthy();
    fireEvent.press(successScreen.getByRole('button', { name: /View Norway/ }));
    expect(mockNavigate).toHaveBeenCalledWith('CountryDetails', {
      countryCode: 'NOR',
    });
  });

  test('search clear and Clear filters reset the input and selected region', () => {
    query.mockReturnValue(
      queryResult({ data: { countries: discoveryCountries, total: 8 } }),
    );
    const { getByLabelText, getByRole, getByText, getAllByRole } =
      renderDiscoverScreen();
    const search = getByLabelText('Search country names');
    fireEvent.changeText(search, 'Japan');
    expect(search.props.value).toBe('Japan');
    fireEvent.press(getByLabelText('Clear search'));
    expect(search.props.value).toBe('');

    fireEvent.press(getByRole('button', { name: 'Africa region' }));
    expect(
      getByRole('button', { name: 'Africa region', selected: true }),
    ).toBeTruthy();
    fireEvent.press(getAllByRole('button', { name: 'Clear all filters' })[0]);
    expect(
      getByRole('button', { name: 'All region', selected: true }),
    ).toBeTruthy();
    expect(getByText('8 countries to get to know')).toBeTruthy();
  });

  test('applies search and region together, then clears both filters', () => {
    query.mockReturnValue(
      queryResult({ data: { countries: discoveryCountries, total: 8 } }),
    );
    const { getByLabelText, getByRole, getByText, queryByText, getAllByRole } =
      renderDiscoverScreen();
    fireEvent.changeText(getByLabelText('Search country names'), 'Sri Lanka');
    fireEvent.press(getByRole('button', { name: 'Asia region' }));
    act(() => jest.advanceTimersByTime(350));
    expect(getByText('Sri Lanka')).toBeTruthy();
    expect(queryByText('France')).toBeNull();
    expect(getByText('1 match · 8 countries')).toBeTruthy();

    fireEvent.press(getByRole('button', { name: 'Europe region' }));
    expect(getByText('No matches in Europe')).toBeTruthy();

    fireEvent.press(getAllByRole('button', { name: 'Clear all filters' })[0]);
    act(() => jest.advanceTimersByTime(350));
    expect(getByText('Sri Lanka')).toBeTruthy();
    expect(getByText('France')).toBeTruthy();
  });
});

describe('country details screen', () => {
  test('shows a loading state and a retryable error state', () => {
    const setOptions = jest.fn();
    const props = {
      route: { params: { countryCode: 'NOR' } } as never,
      navigation: { setOptions } as never,
    };

    detailsQuery.mockReturnValue(queryResult({ isLoading: true }));
    const loading = renderWithFavourites(<CountryDetailsScreen {...props} />);
    expect(loading.getByText('Gathering details…')).toBeTruthy();

    const refetch = jest.fn();
    detailsQuery.mockReturnValue(queryResult({ isError: true, refetch }));
    const error = renderWithFavourites(<CountryDetailsScreen {...props} />);
    fireEvent.press(
      error.getByRole('button', { name: 'Retry loading country details' }),
    );
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  test('loads country details and presents optional REST Countries fields', () => {
    const country: Country = {
      ...norway,
      name: { common: 'Norway', official: 'Kingdom of Norway' },
      currencies: { NOK: { name: 'Norwegian krone', symbol: 'kr' } },
      languages: { nor: 'Norwegian' },
      idd: { root: '+4', suffixes: ['7'] },
      area: 385_207,
      continents: ['Europe'],
      timezones: ['UTC+01:00'],
      borders: ['FIN', 'SWE'],
      latlng: [62, 10],
      tld: ['.no'],
    };
    detailsQuery.mockReturnValue(queryResult({ data: country }));
    const setOptions = jest.fn();
    const { getByText } = renderWithFavourites(
      <CountryDetailsScreen
        route={{ params: { countryCode: 'NOR' } } as never}
        navigation={{ setOptions } as never}
      />,
    );

    expect(detailsQuery).toHaveBeenCalledWith('NOR');
    expect(setOptions).toHaveBeenCalledWith({ title: 'Norway' });
    expect(getByText('Kingdom of Norway')).toBeTruthy();
    expect(getByText('Norwegian krone · kr · NOK')).toBeTruthy();
    expect(getByText('+47')).toBeTruthy();
    expect(getByText('385,207 km²')).toBeTruthy();
    expect(getByText('FIN, SWE')).toBeTruthy();
  });
});

describe('my travel passport screen', () => {
  test('shows visited countries and progress without duplicating favourites', () => {
    query.mockReturnValue(
      queryResult({ data: { countries: discoveryCountries, total: 254 } }),
    );
    const testStore = createFavouritesStore(['FRA'], ['LKA']);
    const { getByText, getAllByText, getByRole, getByTestId, queryByText } =
      render(
        <Provider store={testStore}>
          <PassportScreen />
        </Provider>,
      );

    expect(getByText('Countries visited')).toBeTruthy();
    expect(getByText('Favourites')).toBeTruthy();
    expect(getByTestId('passport-count-summary')).toBeTruthy();
    expect(getAllByText('1')).toHaveLength(2);
    expect(queryByText('Saved favourites')).toBeNull();
    expect(getByText('Sri Lanka')).toBeTruthy();
    expect(queryByText('France')).toBeNull();
    expect(testStore.getState().favourites.countryCodes).toEqual(['FRA']);
    expect(getByText('1 of 254 countries')).toBeTruthy();
    expect(getByText('0.4%')).toBeTruthy();

    fireEvent.press(getByRole('button', { name: 'View Sri Lanka details' }));
    expect(mockNavigate).toHaveBeenCalledWith('CountryDetails', {
      countryCode: 'LKA',
    });

    fireEvent.press(
      getByRole('button', { name: 'Unmark Sri Lanka as visited' }),
    );
    expect(queryByText('Sri Lanka')).toBeNull();
    expect(testStore.getState().favourites.countryCodes).toEqual(['FRA']);
    expect(
      getByText('Countries you mark as visited will appear here.'),
    ).toBeTruthy();

    fireEvent.press(getByRole('button', { name: 'Explore countries' }));
    expect(mockNavigate).toHaveBeenCalledWith('Discover');
  });

  test('keeps saved counts and offers retry when the catalogue fails', () => {
    const refetch = jest.fn();
    query.mockReturnValue(queryResult({ isError: true, refetch }));
    const { getByText, getByRole, queryByText } = renderWithFavourites(
      <PassportScreen />,
      ['FRA'],
      ['LKA'],
    );

    expect(
      getByText(
        'Your saved counts are intact. Country names will appear when the catalogue is available.',
      ),
    ).toBeTruthy();
    expect(
      queryByText('Countries you mark as visited will appear here.'),
    ).toBeNull();
    fireEvent.press(
      getByRole('button', { name: 'Retry loading passport countries' }),
    );
    expect(refetch).toHaveBeenCalledTimes(1);
  });
  test('marks a country visited from its detail screen', () => {
    detailsQuery.mockReturnValue(queryResult({ data: norway }));
    const testStore = createFavouritesStore();
    const props = {
      route: { params: { countryCode: 'NOR' } } as never,
      navigation: { setOptions: jest.fn() } as never,
    };
    const { getByRole } = render(
      <Provider store={testStore}>
        <CountryDetailsScreen {...props} />
      </Provider>,
    );

    fireEvent.press(getByRole('button', { name: 'Mark country as visited' }));
    expect(testStore.getState().visited.countryCodes).toEqual(['NOR']);
  });
});

describe('favourites screen', () => {
  test('shows the empty state and links back to Discover', () => {
    const { getByText, getByRole } = renderWithFavourites(<FavouritesScreen />);
    expect(getByText('Your passport is waiting!')).toBeTruthy();
    fireEvent.press(getByRole('button', { name: 'Explore countries' }));
    expect(mockNavigate).toHaveBeenCalledWith('Discover');
    expect(query).toHaveBeenCalledWith(undefined, { skip: true });
  });

  test('looks up saved countries and allows opening and removing them', () => {
    query.mockReturnValue(
      queryResult({ data: { countries: [norway], total: 1 } }),
    );
    const { getByText, getByRole } = renderWithFavourites(
      <FavouritesScreen />,
      ['NOR'],
    );
    expect(query).toHaveBeenCalledWith(undefined, { skip: false });
    expect(getByText('1 country saved for the journeys ahead.')).toBeTruthy();
    fireEvent.press(getByRole('button', { name: /View Norway/ }));
    expect(mockNavigate).toHaveBeenCalledWith('CountryDetails', {
      countryCode: 'NOR',
    });
    fireEvent.press(
      getByRole('button', { name: 'Remove Norway from favourites' }),
    );
    expect(getByText('Your passport is waiting!')).toBeTruthy();
  });

  test('renders each saved country once and removal preserves visited status', () => {
    query.mockReturnValue(
      queryResult({ data: { countries: [norway], total: 1 } }),
    );
    const testStore = createFavouritesStore(['NOR', 'NOR'], ['NOR']);
    const { getAllByText, getByRole } = render(
      <Provider store={testStore}>
        <FavouritesScreen />
      </Provider>,
    );

    expect(getAllByText('Norway')).toHaveLength(1);
    fireEvent.press(
      getByRole('button', { name: 'Remove Norway from favourites' }),
    );
    expect(testStore.getState().favourites.countryCodes).toEqual([]);
    expect(testStore.getState().visited.countryCodes).toEqual(['NOR']);
  });
});

function createFavouritesStore(
  codes: string[] = [],
  visitedCodes: string[] = [],
) {
  const testStore = configureStore({
    reducer: { favourites: favouritesReducer, visited: visitedReducer },
  });
  testStore.dispatch(hydrateFavourites.fulfilled(codes, 'test', undefined));
  testStore.dispatch(
    hydrateVisitedCountries.fulfilled(visitedCodes, 'test', undefined),
  );
  return testStore;
}

function renderWithFavourites(
  node: ReactElement,
  codes: string[] = [],
  visitedCodes: string[] = [],
) {
  return render(
    <Provider store={createFavouritesStore(codes, visitedCodes)}>
      {node}
    </Provider>,
  );
}
