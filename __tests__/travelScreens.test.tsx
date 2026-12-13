import { Alert, Linking } from 'react-native';
import { act, fireEvent, render } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import type { ReactElement } from 'react';
import { useGetCountryByCodeQuery } from '../src/features/countries/api/countriesApi';
import { useGetCountryTravelContentQuery } from '../src/features/travel/api/travelContentApi';
import { CountryDetailsScreen } from '../src/features/countries/screens/CountryDetailsScreen';
import type { Country } from '../src/features/countries/types/country';
import {
  AttractionsScreen,
  CultureScreen,
  TravelGuideScreen,
  TravelJournalScreen,
} from '../src/features/travel/screens/TravelScreens';
import travelReducer, {
  hydrateTravelData,
} from '../src/features/travel/state/travelSlice';
import favouritesReducer from '../src/features/favourites/state/favouritesSlice';
import visitedReducer from '../src/features/visited/state/visitedSlice';

const mockNavigate = jest.fn();
jest.mock('../src/features/countries/api/countriesApi', () => ({
  useGetCountriesQuery: jest.fn(),
  useGetCountryByCodeQuery: jest.fn(),
}));
jest.mock('../src/features/travel/api/travelContentApi', () => ({
  WIKIMEDIA_USER_AGENT:
    'TravelPassport/1.0 (https://github.com/Sangavig22/travel-passport)',
  useGetCountryTravelContentQuery: jest.fn(),
}));
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate }),
}));

const japan: Country = {
  name: { common: 'Japan', official: 'Japan' },
  cca2: 'JP',
  cca3: 'JPN',
  capital: ['Tokyo'],
  region: 'Asia',
  flags: { png: 'https://example.test/jp.png', alt: 'Flag of Japan' },
  currencies: { JPY: { name: 'Japanese yen', symbol: '¥' } },
  languages: { jpn: 'Japanese' },
};
const countryQuery = jest.mocked(useGetCountryByCodeQuery);
const travelContentQuery = jest.mocked(useGetCountryTravelContentQuery);
function queryResult(overrides: Record<string, unknown> = {}) {
  return {
    data: japan,
    isLoading: false,
    isError: false,
    refetch: jest.fn(),
    ...overrides,
  } as never;
}
function makeStore() {
  const testStore = configureStore({
    reducer: {
      travel: travelReducer,
      favourites: favouritesReducer,
      visited: visitedReducer,
    },
  });
  testStore.dispatch(
    hydrateTravelData.fulfilled(
      { completedTasks: {}, journalEntries: [] },
      'test',
    ),
  );
  return testStore;
}
function renderScreen(node: ReactElement, testStore = makeStore()) {
  return {
    ...render(<Provider store={testStore}>{node}</Provider>),
    store: testStore,
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  countryQuery.mockReturnValue(queryResult());
  travelContentQuery.mockReturnValue({
    data: undefined,
    isLoading: false,
    isError: false,
    refetch: jest.fn(),
  } as never);
});

describe('travel companion country screens', () => {
  test('shows sourced Japan attractions and an honest fallback for unsupported countries', () => {
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    const { getByText, getAllByRole, rerender } = renderScreen(
      <AttractionsScreen
        route={{ params: { countryCode: 'JPN' } } as never}
        navigation={{} as never}
      />,
    );
    expect(getByText('Mount Fuji')).toBeTruthy();
    fireEvent.press(
      getAllByRole('link', {
        name: 'Source: Japan National Tourism Organization',
      })[0],
    );
    expect(open).toHaveBeenCalled();
    countryQuery.mockReturnValue(
      queryResult({
        data: { ...japan, cca3: 'MNE', name: { common: 'Montenegro' } },
      }),
    );
    rerender(
      <Provider store={makeStore()}>
        <AttractionsScreen
          route={{ params: { countryCode: 'MNE' } } as never}
          navigation={{} as never}
        />
      </Provider>,
    );
    expect(getByText('No reliable attraction pages found')).toBeTruthy();
    open.mockRestore();
  });

  test('shows country-specific culture and API language data', () => {
    const { getByText } = renderScreen(
      <CultureScreen
        route={{ params: { countryCode: 'JPN' } } as never}
        navigation={{} as never}
      />,
    );
    expect(getByText('Japanese')).toBeTruthy();
    expect(getByText('Sushi and sashimi')).toBeTruthy();
    expect(getByText('Japanese matsuri')).toBeTruthy();
  });

  test('shows loading and retry states for dynamic attraction discovery', () => {
    const refetch = jest.fn();
    const france: Country = {
      ...japan,
      cca2: 'FR',
      cca3: 'FRA',
      name: { common: 'France', official: 'French Republic' },
    };
    countryQuery.mockReturnValue(queryResult({ data: france }));
    travelContentQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
      refetch,
    } as never);
    const screen = renderScreen(
      <AttractionsScreen
        route={{ params: { countryCode: 'FRA' } } as never}
        navigation={{} as never}
      />,
    );
    expect(screen.getByLabelText('Loading travel discovery')).toBeTruthy();

    travelContentQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      refetch,
    } as never);
    screen.rerender(
      <Provider store={makeStore()}>
        <AttractionsScreen
          route={{ params: { countryCode: 'FRA' } } as never}
          navigation={{} as never}
        />
      </Provider>,
    );
    fireEvent.press(
      screen.getByRole('button', { name: 'Retry loading attractions' }),
    );
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  test('shows country-matched dynamic places with their source and image license', () => {
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    const sriLanka: Country = {
      ...japan,
      cca2: 'LK',
      cca3: 'LKA',
      name: {
        common: 'Sri Lanka',
        official: 'Democratic Socialist Republic of Sri Lanka',
      },
      capital: ['Sri Jayawardenepura Kotte'],
    };
    countryQuery.mockReturnValue(queryResult({ data: sriLanka }));
    travelContentQuery.mockReturnValue({
      data: {
        attractions: [
          {
            id: 1,
            countryCode: 'LKA',
            countryName: 'Sri Lanka',
            title: 'Colombo',
            description: 'A city in Sri Lanka.',
            articleUrl: 'https://en.wikipedia.org/wiki/Colombo',
            imageUrl: 'https://upload.wikimedia.org/example.jpg',
            imageAuthor: 'Test Photographer',
            imageLicense: 'CC BY-SA 4.0',
            imageLicenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
            imageSourceUrl:
              'https://commons.wikimedia.org/wiki/File:Colombo.jpg',
          },
        ],
        culture: [],
      },
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    } as never);
    const {
      getByText,
      getAllByText,
      getByRole,
      getByLabelText,
      queryByLabelText,
    } = renderScreen(
      <AttractionsScreen
        route={{ params: { countryCode: 'LKA' } } as never}
        navigation={{} as never}
      />,
    );
    expect(getByText('Popular attractions')).toBeTruthy();
    expect(getByText('Colombo')).toBeTruthy();
    expect(getAllByText('Sri Lanka').length).toBeGreaterThan(0);
    expect(getByText(/Test Photographer.*CC BY-SA 4.0/)).toBeTruthy();
    const destinationImage = getByLabelText('Image for Colombo');
    expect(getByLabelText('Loading destination photo')).toBeTruthy();
    expect(destinationImage.props.source.headers['User-Agent']).toMatch(
      /^TravelPassport\/1\.0/,
    );
    expect(destinationImage.props.source.headers.Accept).toContain(
      'image/jpeg',
    );
    fireEvent(destinationImage, 'load', {
      nativeEvent: { source: { width: 900, height: 600 } },
    });
    expect(queryByLabelText('Loading destination photo')).toBeNull();
    expect(travelContentQuery).toHaveBeenCalledWith(
      { countryCode: 'LKA', countryName: 'Sri Lanka' },
      { skip: false },
    );
    fireEvent.press(getByRole('link', { name: 'Read Colombo on Wikipedia' }));
    fireEvent.press(getByRole('link', { name: /Image by Test Photographer/ }));
    expect(open).toHaveBeenCalledWith('https://en.wikipedia.org/wiki/Colombo');
    expect(open).toHaveBeenCalledWith(
      'https://commons.wikimedia.org/wiki/File:Colombo.jpg',
    );
    open.mockRestore();
  });

  test('shows the destination fallback when a licensed thumbnail fails to load', () => {
    const sriLanka: Country = {
      ...japan,
      cca2: 'LK',
      cca3: 'LKA',
      name: {
        common: 'Sri Lanka',
        official: 'Democratic Socialist Republic of Sri Lanka',
      },
    };
    countryQuery.mockReturnValue(queryResult({ data: sriLanka }));
    travelContentQuery.mockReturnValue({
      data: {
        attractions: [
          {
            id: 2,
            countryCode: 'LKA',
            countryName: 'Sri Lanka',
            title: 'Sigiriya',
            description: 'A historic site in Sri Lanka.',
            articleUrl: 'https://en.wikipedia.org/wiki/Sigiriya',
            imageUrl: 'https://thumb.wikimedia.org/example.jpg',
            imageAuthor: 'Photographer',
            imageLicense: 'CC BY-SA 4.0',
            imageSourceUrl:
              'https://commons.wikimedia.org/wiki/File:Sigiriya.jpg',
          },
        ],
        culture: [],
      },
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    } as never);
    const screen = renderScreen(
      <AttractionsScreen
        route={{ params: { countryCode: 'LKA' } } as never}
        navigation={{} as never}
      />,
    );
    const image = screen.getByLabelText('Image for Sigiriya');
    fireEvent(image, 'error', { nativeEvent: { error: '403' } });
    expect(screen.queryByLabelText('Loading destination photo')).toBeNull();
    expect(screen.getByText('No licensed preview')).toBeTruthy();
  });

  test('shows a destination-specific fallback when Wikimedia has no licensed image', () => {
    const france: Country = {
      ...japan,
      cca2: 'FR',
      cca3: 'FRA',
      name: { common: 'France', official: 'French Republic' },
    };
    countryQuery.mockReturnValue(queryResult({ data: france }));
    travelContentQuery.mockReturnValue({
      data: {
        attractions: [
          {
            id: 3,
            countryCode: 'FRA',
            countryName: 'France',
            title: 'Eiffel Tower',
            description: 'A landmark in Paris, France.',
            articleUrl: 'https://en.wikipedia.org/wiki/Eiffel_Tower',
          },
        ],
        culture: [],
      },
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    } as never);
    const screen = renderScreen(
      <AttractionsScreen
        route={{ params: { countryCode: 'FRA' } } as never}
        navigation={{} as never}
      />,
    );

    expect(screen.getByText('Eiffel Tower')).toBeTruthy();
    expect(screen.getByText('No licensed preview')).toBeTruthy();
    expect(
      screen.getByRole('link', { name: 'Read Eiffel Tower on Wikipedia' }),
    ).toBeTruthy();
  });

  test('shows dynamically retrieved culture pages for a non-curated country', () => {
    const france: Country = {
      ...japan,
      cca2: 'FR',
      cca3: 'FRA',
      name: { common: 'France', official: 'French Republic' },
      languages: { fra: 'French' },
    };
    countryQuery.mockReturnValue(queryResult({ data: france }));
    travelContentQuery.mockReturnValue({
      data: {
        attractions: [],
        culture: [
          {
            id: 2,
            countryCode: 'FRA',
            countryName: 'France',
            title: 'Culture of France',
            description: 'The culture of France has a long history.',
            articleUrl: 'https://en.wikipedia.org/wiki/Culture_of_France',
          },
        ],
      },
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    } as never);
    const { getByText, getByRole } = renderScreen(
      <CultureScreen
        route={{ params: { countryCode: 'FRA' } } as never}
        navigation={{} as never}
      />,
    );
    expect(getByText('Culture of France')).toBeTruthy();
    expect(
      getByRole('link', { name: 'Read Culture of France on Wikipedia' }),
    ).toBeTruthy();
  });

  test('renders currency and languages and toggles persisted checklist state', () => {
    const {
      getByText,
      getByRole,
      store: testStore,
    } = renderScreen(
      <TravelGuideScreen
        route={{ params: { countryCode: 'JPN' } } as never}
        navigation={{} as never}
      />,
    );
    expect(getByText(/Japanese yen/)).toBeTruthy();
    expect(getByText('Getting to the Mount Fuji area')).toBeTruthy();
    expect(getByText('Japanese')).toBeTruthy();
    fireEvent.press(getByRole('checkbox', { name: 'Check passport validity' }));
    expect(testStore.getState().travel.completedTasks.JPN).toEqual([
      'passport',
    ]);
    const alertSpy = jest
      .spyOn(Alert, 'alert')
      .mockImplementation((_title, _message, buttons) => {
        buttons?.find(button => button.text === 'Reset')?.onPress?.();
      });
    fireEvent.press(getByRole('button', { name: 'Reset travel checklist' }));
    expect(testStore.getState().travel.completedTasks.JPN).toBeUndefined();
    alertSpy.mockRestore();
  });

  test('creates, edits and confirms deletion of a journal memory', () => {
    const alertSpy = jest
      .spyOn(Alert, 'alert')
      .mockImplementation((_title, _message, buttons) => {
        buttons?.find(button => button.text === 'Delete')?.onPress?.();
      });
    const {
      getByRole,
      getByLabelText,
      getByText,
      queryByText,
      store: testStore,
    } = renderScreen(
      <TravelJournalScreen
        route={{ params: { countryCode: 'JPN' } } as never}
        navigation={{} as never}
      />,
    );
    fireEvent.changeText(getByLabelText('Journal note'), 'A lovely visit');
    fireEvent.changeText(getByLabelText('Visited date'), '2024-02-29');
    fireEvent.press(getByRole('button', { name: 'Save journal entry' }));
    expect(getByText('A lovely visit')).toBeTruthy();
    expect(testStore.getState().travel.journalEntries).toHaveLength(1);

    fireEvent.press(
      getByRole('button', { name: 'Edit memory from 2024-02-29' }),
    );
    fireEvent.changeText(getByLabelText('Journal note'), 'Updated memory');
    fireEvent.press(getByRole('button', { name: 'Save journal changes' }));
    expect(getByText('Updated memory')).toBeTruthy();
    expect(testStore.getState().travel.journalEntries).toHaveLength(1);

    act(() =>
      fireEvent.press(
        getByRole('button', { name: 'Delete memory from 2024-02-29' }),
      ),
    );
    expect(alertSpy).toHaveBeenCalled();
    expect(queryByText('Updated memory')).toBeNull();
    expect(testStore.getState().travel.journalEntries).toEqual([]);
    alertSpy.mockRestore();
  });

  test('Country Details cards pass the selected country code to navigation', () => {
    countryQuery.mockReturnValue(queryResult());
    const setOptions = jest.fn();
    const props = {
      route: { params: { countryCode: 'JPN' } } as never,
      navigation: { setOptions, navigate: mockNavigate } as never,
    };
    const { getByRole } = renderScreen(<CountryDetailsScreen {...props} />);
    fireEvent.press(getByRole('button', { name: 'Explore attractions' }));
    expect(mockNavigate).toHaveBeenCalledWith('Attractions', {
      countryCode: 'JPN',
    });
  });
});
