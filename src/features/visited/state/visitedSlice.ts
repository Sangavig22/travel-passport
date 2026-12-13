import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { loadVisitedCountries } from '../services/visitedStorage';

type VisitedState = {
  countryCodes: string[];
  isHydrated: boolean;
  persistenceError: string | null;
};

const initialState: VisitedState = {
  countryCodes: [],
  isHydrated: false,
  persistenceError: null,
};

export const hydrateVisitedCountries = createAsyncThunk<
  string[],
  void,
  { rejectValue: string }
>('visited/hydrate', async (_, { rejectWithValue }) => {
  try {
    return await loadVisitedCountries();
  } catch {
    return rejectWithValue('Visited countries could not be restored.');
  }
});

const visitedSlice = createSlice({
  name: 'visited',
  initialState,
  reducers: {
    visitedCountryAdded(state, action: PayloadAction<string>) {
      if (!state.isHydrated) return;
      const code = action.payload.trim().toUpperCase();
      if (!/^[A-Z]{3}$/.test(code) || state.countryCodes.includes(code)) return;
      state.countryCodes.push(code);
      state.persistenceError = null;
    },
    visitedCountryRemoved(state, action: PayloadAction<string>) {
      if (!state.isHydrated) return;
      const code = action.payload.trim().toUpperCase();
      state.countryCodes = state.countryCodes.filter(item => item !== code);
      state.persistenceError = null;
    },
    visitedCountriesPersisted(state) {
      state.persistenceError = null;
    },
    visitedCountriesPersistenceFailed(state) {
      state.persistenceError = 'Visited country changes could not be saved.';
    },
  },
  extraReducers: builder => {
    builder
      .addCase(hydrateVisitedCountries.fulfilled, (state, action) => {
        state.countryCodes = action.payload;
        state.isHydrated = true;
        state.persistenceError = null;
      })
      .addCase(hydrateVisitedCountries.rejected, (state, action) => {
        state.isHydrated = true;
        state.persistenceError =
          action.payload ?? 'Visited country storage is unavailable.';
      });
  },
});

export const {
  visitedCountryAdded,
  visitedCountryRemoved,
  visitedCountriesPersisted,
  visitedCountriesPersistenceFailed,
} = visitedSlice.actions;
export default visitedSlice.reducer;
