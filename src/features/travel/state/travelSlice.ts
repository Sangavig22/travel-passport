import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import {
  loadTravelData,
  type JournalEntry,
  type TravelData,
} from '../services/travelStorage';

type TravelState = TravelData & {
  isHydrated: boolean;
  persistenceError: string | null;
};
function isValidDate(value: string): boolean {
  const parts = value.split('-').map(Number);
  if (parts.length !== 3 || parts.some(part => !Number.isInteger(part)))
    return false;
  const [year, month, day] = parts;
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

const initialState: TravelState = {
  completedTasks: {},
  journalEntries: [],
  isHydrated: false,
  persistenceError: null,
};

export const hydrateTravelData = createAsyncThunk<TravelData>(
  'travel/hydrate',
  loadTravelData,
);

const travelSlice = createSlice({
  name: 'travel',
  initialState,
  reducers: {
    checklistTaskToggled(
      state,
      action: PayloadAction<{ countryCode: string; taskId: string }>,
    ) {
      if (!state.isHydrated) return;
      const countryCode = action.payload.countryCode.toUpperCase();
      if (!/^[A-Z]{3}$/.test(countryCode) || !action.payload.taskId.trim())
        return;
      const current = state.completedTasks[countryCode] ?? [];
      state.completedTasks[countryCode] = current.includes(
        action.payload.taskId,
      )
        ? current.filter(id => id !== action.payload.taskId)
        : [...current, action.payload.taskId];
      state.persistenceError = null;
    },
    checklistReset(state, action: PayloadAction<string>) {
      if (!state.isHydrated) return;
      const countryCode = action.payload.trim().toUpperCase();
      if (!/^[A-Z]{3}$/.test(countryCode)) return;
      delete state.completedTasks[countryCode];
      state.persistenceError = null;
    },
    journalEntrySaved(state, action: PayloadAction<JournalEntry>) {
      if (!state.isHydrated) return;
      const entry = action.payload;
      if (
        !entry.id.trim() ||
        !entry.note.trim() ||
        !/^[A-Z]{3}$/.test(entry.countryCode) ||
        !isValidDate(entry.visitedDate) ||
        !Number.isInteger(entry.rating) ||
        entry.rating < 1 ||
        entry.rating > 5
      )
        return;
      const index = state.journalEntries.findIndex(
        item => item.id === entry.id,
      );
      if (index < 0)
        state.journalEntries.unshift({ ...entry, note: entry.note.trim() });
      else state.journalEntries[index] = { ...entry, note: entry.note.trim() };
      state.persistenceError = null;
    },
    journalEntryDeleted(state, action: PayloadAction<string>) {
      if (!state.isHydrated) return;
      state.journalEntries = state.journalEntries.filter(
        entry => entry.id !== action.payload,
      );
      state.persistenceError = null;
    },
    travelDataPersisted(state) {
      state.persistenceError = null;
    },
    travelDataPersistenceFailed(state) {
      state.persistenceError =
        'Travel notes could not be saved on this device.';
    },
  },
  extraReducers: builder =>
    builder
      .addCase(hydrateTravelData.fulfilled, (state, action) => {
        state.completedTasks = action.payload.completedTasks;
        state.journalEntries = action.payload.journalEntries;
        state.isHydrated = true;
      })
      .addCase(hydrateTravelData.rejected, state => {
        state.isHydrated = true;
      }),
});

export const {
  checklistTaskToggled,
  checklistReset,
  journalEntrySaved,
  journalEntryDeleted,
  travelDataPersisted,
  travelDataPersistenceFailed,
} = travelSlice.actions;
export default travelSlice.reducer;
