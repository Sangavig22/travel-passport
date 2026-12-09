import AsyncStorage from '@react-native-async-storage/async-storage';
import { waitFor } from '@testing-library/react-native';
import { store } from '../src/app/store';
import {
  favouriteAdded,
  favouriteRemoved,
  hydrateFavourites,
  default as favouritesReducer,
} from '../src/features/favourites/state/favouritesSlice';
import {
  favouritesStorageKey,
  loadFavourites,
  saveFavourites,
} from '../src/features/favourites/services/favouritesStorage';

const storage = jest.mocked(AsyncStorage);

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

describe('favourite storage', () => {
  test('loads normalized, unique three-letter country codes', async () => {
    await AsyncStorage.setItem(
      favouritesStorageKey,
      JSON.stringify(['lka', 'JPN', 'JPN', 'nope', 4]),
    );

    await expect(loadFavourites()).resolves.toEqual(['LKA', 'JPN']);
  });

  test('removes malformed saved JSON and returns an empty collection', async () => {
    await AsyncStorage.setItem(favouritesStorageKey, '{not-json');

    await expect(loadFavourites()).resolves.toEqual([]);
    expect(await AsyncStorage.getItem(favouritesStorageKey)).toBeNull();
  });

  test('persists only normalized, unique country codes', async () => {
    await saveFavourites(['lka', 'JPN', 'LKA', 'invalid']);

    expect(storage.setItem).toHaveBeenCalledWith(
      favouritesStorageKey,
      JSON.stringify(['LKA', 'JPN']),
    );
  });
});

describe('favourites state', () => {
  test('waits for hydration, then adds once and removes a country', () => {
    let state = favouritesReducer(undefined, favouriteAdded('LKA'));
    expect(state.countryCodes).toEqual([]);

    state = favouritesReducer(
      state,
      hydrateFavourites.fulfilled(['LKA'], 'restore', undefined),
    );
    expect(state.isHydrated).toBe(true);
    expect(state.countryCodes).toEqual(['LKA']);

    state = favouritesReducer(state, favouriteAdded('jpn'));
    state = favouritesReducer(state, favouriteAdded('JPN'));
    expect(state.countryCodes).toEqual(['LKA', 'JPN']);

    state = favouritesReducer(state, favouriteRemoved('lka'));
    expect(state.countryCodes).toEqual(['JPN']);
  });

  test('restores saved codes through the hydration thunk', async () => {
    await AsyncStorage.setItem(favouritesStorageKey, JSON.stringify(['NOR']));
    const action = await hydrateFavourites()(jest.fn(), jest.fn, {} as never);

    expect(hydrateFavourites.fulfilled.match(action)).toBe(true);
    if (hydrateFavourites.fulfilled.match(action)) {
      expect(action.payload).toEqual(['NOR']);
    }
  });

  test('persists a Redux favourite change through the store middleware', async () => {
    store.dispatch(hydrateFavourites.fulfilled([], 'test', undefined));
    store.dispatch(favouriteAdded('NOR'));

    await waitFor(async () => {
      expect(await AsyncStorage.getItem(favouritesStorageKey)).toBe(
        JSON.stringify(['NOR']),
      );
    });
  });
});
