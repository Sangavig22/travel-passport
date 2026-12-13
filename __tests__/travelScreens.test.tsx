import { Alert, Linking } from 'react-native';
import { act, fireEvent, render } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import type { ReactElement } from 'react';
import { useGetCountryByCodeQuery } from '../src/features/countries/api/countriesApi';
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
    expect(getByText('More place guides are coming soon')).toBeTruthy();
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
