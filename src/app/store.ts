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

const rootReducer = combineReducers({
  auth: authReducer,
  favourites: favouritesReducer,
  [countriesApi.reducerPath]: countriesApi.reducer,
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

export const store = configureStore({
  reducer: rootReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware().concat(
      countriesApi.middleware,
      favouritesPersistence.middleware,
    ),
});
export type AppDispatch = typeof store.dispatch;
