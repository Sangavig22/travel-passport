import AsyncStorage from '@react-native-async-storage/async-storage';
import { waitFor } from '@testing-library/react-native';
import { store } from '../src/app/store';
import travelReducer, {
  checklistReset,
  checklistTaskToggled,
  hydrateTravelData,
  journalEntryDeleted,
  journalEntrySaved,
} from '../src/features/travel/state/travelSlice';
import {
  loadTravelData,
  saveTravelData,
  travelStorageKey,
  type JournalEntry,
} from '../src/features/travel/services/travelStorage';

const validEntry: JournalEntry = {
  id: 'entry-1',
  countryCode: 'JPN',
  note: 'Visited the old town.',
  visitedDate: '2024-02-29',
  rating: 4,
};

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

describe('travel companion persistence', () => {
  test('saves and restores checklists and valid private journal entries', async () => {
    const data = {
      completedTasks: { JPN: ['passport', 'documents'] },
      journalEntries: [validEntry],
    };
    await saveTravelData(data);
    await expect(loadTravelData()).resolves.toEqual(data);
  });

  test('filters invalid entries without destroying the original stored value', async () => {
    const raw = '{not-json';
    await AsyncStorage.setItem(travelStorageKey, raw);
    await expect(loadTravelData()).resolves.toEqual({
      completedTasks: {},
      journalEntries: [],
    });
    await expect(AsyncStorage.getItem(travelStorageKey)).resolves.toBe(raw);
  });

  test('persists checklist and journal actions through the Redux listener', async () => {
    store.dispatch(
      hydrateTravelData.fulfilled(
        { completedTasks: {}, journalEntries: [] },
        'restore',
      ),
    );
    store.dispatch(
      checklistTaskToggled({ countryCode: 'JPN', taskId: 'passport' }),
    );
    store.dispatch(journalEntrySaved(validEntry));

    await waitFor(async () => {
      const stored = await AsyncStorage.getItem(travelStorageKey);
      expect(stored).not.toBeNull();
      expect(JSON.parse(stored as string)).toEqual({
        completedTasks: { JPN: ['passport'] },
        journalEntries: [validEntry],
      });
    });
    store.dispatch(checklistReset('JPN'));
    await waitFor(async () => {
      const stored = await AsyncStorage.getItem(travelStorageKey);
      expect(JSON.parse(stored as string)).toEqual({
        completedTasks: {},
        journalEntries: [validEntry],
      });
    });
  });
});

describe('travel companion reducer', () => {
  test('requires hydration and toggles checklist items independently by country', () => {
    let state = travelReducer(
      undefined,
      checklistTaskToggled({ countryCode: 'JPN', taskId: 'passport' }),
    );
    expect(state.completedTasks).toEqual({});
    state = travelReducer(
      state,
      hydrateTravelData.fulfilled(
        { completedTasks: {}, journalEntries: [] },
        'restore',
      ),
    );
    state = travelReducer(
      state,
      checklistTaskToggled({ countryCode: 'jpn', taskId: 'passport' }),
    );
    state = travelReducer(
      state,
      checklistTaskToggled({ countryCode: 'FRA', taskId: 'passport' }),
    );
    expect(state.completedTasks).toEqual({
      JPN: ['passport'],
      FRA: ['passport'],
    });
    state = travelReducer(
      state,
      checklistTaskToggled({ countryCode: 'JPN', taskId: 'passport' }),
    );
    expect(state.completedTasks.JPN).toEqual([]);
    state = travelReducer(state, checklistReset('FRA'));
    expect(state.completedTasks).toEqual({ JPN: [] });
  });

  test('validates, trims, edits, and deletes journal entries', () => {
    let state = travelReducer(
      undefined,
      hydrateTravelData.fulfilled(
        { completedTasks: {}, journalEntries: [] },
        'restore',
      ),
    );
    state = travelReducer(
      state,
      journalEntrySaved({ ...validEntry, note: '  Memory  ' }),
    );
    expect(state.journalEntries[0].note).toBe('Memory');
    state = travelReducer(
      state,
      journalEntrySaved({ ...validEntry, note: 'Edited memory', rating: 5 }),
    );
    expect(state.journalEntries).toHaveLength(1);
    expect(state.journalEntries[0]).toMatchObject({
      note: 'Edited memory',
      rating: 5,
    });
    state = travelReducer(
      state,
      journalEntrySaved({
        ...validEntry,
        id: 'invalid-date',
        visitedDate: '2024-02-31',
      }),
    );
    expect(state.journalEntries).toHaveLength(1);
    state = travelReducer(state, journalEntryDeleted(validEntry.id));
    expect(state.journalEntries).toEqual([]);
  });
});
