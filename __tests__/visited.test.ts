import AsyncStorage from '@react-native-async-storage/async-storage';
import { waitFor } from '@testing-library/react-native';
import { store } from '../src/app/store';
import {
  hydrateVisitedCountries,
  visitedCountryAdded,
  visitedCountryRemoved,
  default as visitedReducer,
} from '../src/features/visited/state/visitedSlice';
import {
  loadVisitedCountries,
  saveVisitedCountries,
  visitedStorageKey,
} from '../src/features/visited/services/visitedStorage';

const storage = jest.mocked(AsyncStorage);

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

describe('visited country storage', () => {
  test('loads normalized unique country codes', async () => {
    await AsyncStorage.setItem(
      visitedStorageKey,
      JSON.stringify(['lka', 'JPN', 'JPN', 'invalid', 4]),
    );
    await expect(loadVisitedCountries()).resolves.toEqual(['LKA', 'JPN']);
  });

  test('removes malformed saved data and returns an empty list', async () => {
    await AsyncStorage.setItem(visitedStorageKey, '{not-json');
    await expect(loadVisitedCountries()).resolves.toEqual([]);
    expect(await AsyncStorage.getItem(visitedStorageKey)).toBeNull();
  });

  test('persists normalized unique country codes', async () => {
    await saveVisitedCountries(['lka', 'JPN', 'LKA', 'invalid']);
    expect(storage.setItem).toHaveBeenCalledWith(
      visitedStorageKey,
      JSON.stringify(['LKA', 'JPN']),
    );
  });
});

describe('visited country state', () => {
  test('hydrates before adding, deduplicates, and supports unmarking', () => {
    let state = visitedReducer(undefined, visitedCountryAdded('LKA'));
    expect(state.countryCodes).toEqual([]);
    state = visitedReducer(
      state,
      hydrateVisitedCountries.fulfilled(['LKA'], 'restore', undefined),
    );
    state = visitedReducer(state, visitedCountryAdded('jpn'));
    state = visitedReducer(state, visitedCountryAdded('JPN'));
    expect(state.countryCodes).toEqual(['LKA', 'JPN']);
    state = visitedReducer(state, visitedCountryRemoved('lka'));
    expect(state.countryCodes).toEqual(['JPN']);
  });

  test('restores saved codes through the hydration thunk', async () => {
    await AsyncStorage.setItem(visitedStorageKey, JSON.stringify(['NOR']));
    const action = await hydrateVisitedCountries()(
      jest.fn(),
      jest.fn,
      {} as never,
    );
    expect(hydrateVisitedCountries.fulfilled.match(action)).toBe(true);
    if (hydrateVisitedCountries.fulfilled.match(action)) {
      expect(action.payload).toEqual(['NOR']);
    }
  });

  test('persists visited changes through the Redux listener', async () => {
    store.dispatch(hydrateVisitedCountries.fulfilled([], 'test', undefined));
    store.dispatch(visitedCountryAdded('NOR'));
    await waitFor(async () => {
      expect(await AsyncStorage.getItem(visitedStorageKey)).toBe(
        JSON.stringify(['NOR']),
      );
    });
  });
});
