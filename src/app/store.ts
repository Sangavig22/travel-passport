import {
  combineReducers,
  configureStore,
  createListenerMiddleware,
  isAnyOf,
} from '@reduxjs/toolkit';
import authReducer from '../features/auth/state/authSlice';
import favouritesReducer, {
  favouriteAdded,
  favouriteRemoved,
  favouritesPersisted,
  favouritesPersistenceFailed,
} from '../features/favourites/state/favouritesSlice';
import { saveFavourites } from '../features/favourites/services/favouritesStorage';
import { countriesApi } from '../features/countries/api/countriesApi';
import { travelContentApi } from '../features/travel/api/travelContentApi';
import visitedReducer, {
  visitedCountryAdded,
  visitedCountryRemoved,
  visitedCountriesPersisted,
  visitedCountriesPersistenceFailed,
} from '../features/visited/state/visitedSlice';
import { saveVisitedCountries } from '../features/visited/services/visitedStorage';
import travelReducer, {
  checklistReset,
  checklistTaskToggled,
  journalEntrySaved,
  journalEntryDeleted,
  travelDataPersisted,
  travelDataPersistenceFailed,
} from '../features/travel/state/travelSlice';
import { saveTravelData } from '../features/travel/services/travelStorage';

const rootReducer = combineReducers({
  auth: authReducer,
  favourites: favouritesReducer,
  visited: visitedReducer,
  travel: travelReducer,
  [countriesApi.reducerPath]: countriesApi.reducer,
  [travelContentApi.reducerPath]: travelContentApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

const favouritesPersistence = createListenerMiddleware<RootState>();

favouritesPersistence.startListening({
  matcher: isAnyOf(favouriteAdded, favouriteRemoved),
  effect: async (_action, listenerApi) => {
    const previousCodes =
      listenerApi.getOriginalState().favourites.countryCodes;
    const { countryCodes, isHydrated } = listenerApi.getState().favourites;
    const unchanged =
      previousCodes.length === countryCodes.length &&
      previousCodes.every((code, index) => code === countryCodes[index]);
    if (!isHydrated || unchanged) return;

    try {
      await saveFavourites(countryCodes);
      listenerApi.dispatch(favouritesPersisted());
    } catch {
      listenerApi.dispatch(favouritesPersistenceFailed());
    }
  },
});

const visitedPersistence = createListenerMiddleware<RootState>();

visitedPersistence.startListening({
  matcher: isAnyOf(visitedCountryAdded, visitedCountryRemoved),
  effect: async (_action, listenerApi) => {
    const previousCodes = listenerApi.getOriginalState().visited.countryCodes;
    const { countryCodes, isHydrated } = listenerApi.getState().visited;
    const unchanged =
      previousCodes.length === countryCodes.length &&
      previousCodes.every((code, index) => code === countryCodes[index]);
    if (!isHydrated || unchanged) return;

    try {
      await saveVisitedCountries(countryCodes);
      listenerApi.dispatch(visitedCountriesPersisted());
    } catch {
      listenerApi.dispatch(visitedCountriesPersistenceFailed());
    }
  },
});

const travelPersistence = createListenerMiddleware<RootState>();
travelPersistence.startListening({
  matcher: isAnyOf(
    checklistTaskToggled,
    checklistReset,
    journalEntrySaved,
    journalEntryDeleted,
  ),
  effect: async (_action, listenerApi) => {
    const { travel } = listenerApi.getState();
    if (!travel.isHydrated) return;
    try {
      await saveTravelData({
        completedTasks: travel.completedTasks,
        journalEntries: travel.journalEntries,
      });
      listenerApi.dispatch(travelDataPersisted());
    } catch {
      listenerApi.dispatch(travelDataPersistenceFailed());
    }
  },
});
export const store = configureStore({
  reducer: rootReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware().concat(
      countriesApi.middleware,
      travelContentApi.middleware,
      favouritesPersistence.middleware,
      visitedPersistence.middleware,
      travelPersistence.middleware,
    ),
});
export type AppDispatch = typeof store.dispatch;
