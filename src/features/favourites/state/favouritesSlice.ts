import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { loadFavourites } from '../services/favouritesStorage';

type FavouritesState = {
  countryCodes: string[];
  isHydrated: boolean;
  persistenceError: string | null;
};

const initialState: FavouritesState = {
  countryCodes: [],
  isHydrated: false,
  persistenceError: null,
};

export const hydrateFavourites = createAsyncThunk<
  string[],
  void,
  { rejectValue: string }
>('favourites/hydrate', async (_, { rejectWithValue }) => {
  try {
    return await loadFavourites();
  } catch {
    return rejectWithValue(
      'Saved countries could not be restored from storage.',
    );
  }
});

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    favouriteAdded(state, action: PayloadAction<string>) {
      if (!state.isHydrated) return;
      const code = action.payload.trim().toUpperCase();
      if (!/^[A-Z]{3}$/.test(code) || state.countryCodes.includes(code)) return;
      state.countryCodes.push(code);
      state.persistenceError = null;
    },
    favouriteRemoved(state, action: PayloadAction<string>) {
      if (!state.isHydrated) return;
      const code = action.payload.trim().toUpperCase();
      state.countryCodes = state.countryCodes.filter(item => item !== code);
      state.persistenceError = null;
    },
    favouritesPersistenceFailed(state) {
      state.persistenceError =
        'Favourite changes could not be saved on this device.';
    },
    favouritesPersisted(state) {
      state.persistenceError = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(hydrateFavourites.fulfilled, (state, action) => {
        state.countryCodes = action.payload;
        state.isHydrated = true;
        state.persistenceError = null;
      })
      .addCase(hydrateFavourites.rejected, (state, action) => {
        state.isHydrated = true;
        state.persistenceError =
          action.payload ?? 'Favourite storage is temporarily unavailable.';
      });
  },
});

export const {
  favouriteAdded,
  favouriteRemoved,
  favouritesPersisted,
  favouritesPersistenceFailed,
} = favouritesSlice.actions;
export default favouritesSlice.reducer;
