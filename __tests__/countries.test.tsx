import { fireEvent, render } from '@testing-library/react-native';
import { CountryCard } from '../src/features/countries/components/CountryCard';
import { useGetCountriesQuery } from '../src/features/countries/api/countriesApi';
import { DiscoverScreen } from '../src/features/countries/screens/DiscoverScreen';
import type { Country } from '../src/features/countries/types/country';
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

const mockNavigate = jest.fn();

jest.mock('../src/features/countries/api/countriesApi', () => ({
  useGetCountriesQuery: jest.fn(),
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

const query = jest.mocked(useGetCountriesQuery);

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

describe('country discovery UI', () => {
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
    const { getByLabelText, queryByText } = render(<DiscoverScreen />);
    expect(getByLabelText('Loading countries')).toBeTruthy();
    expect(queryByText('No places to show just yet')).toBeNull();
  });

  test('shows an empty state when the successful response has no countries', () => {
    query.mockReturnValue(queryResult({ data: [] }));
    const { getByText, getByRole } = render(<DiscoverScreen />);
    expect(getByText('No places to show just yet')).toBeTruthy();
    expect(
      getByRole('button', { name: 'Retry loading countries' }),
    ).toBeTruthy();
  });

  test('shows an error retry action and opens details with the ISO country code', () => {
    const refetch = jest.fn();
    query.mockReturnValue(queryResult({ isError: true, refetch }));
    const errorScreen = render(<DiscoverScreen />);
    fireEvent.press(
      errorScreen.getByRole('button', { name: 'Retry loading countries' }),
    );
    expect(refetch).toHaveBeenCalledTimes(1);

    query.mockReturnValue(queryResult({ data: [norway] }));
    const successScreen = render(<DiscoverScreen />);
    expect(successScreen.getByText('1 place to get to know')).toBeTruthy();
    fireEvent.press(successScreen.getByRole('button', { name: /View Norway/ }));
    expect(mockNavigate).toHaveBeenCalledWith('CountryDetails', {
      countryCode: 'NOR',
    });
  });
});
