import { getJSON, saveJSON } from '../../../storage/localStorage';

export type JournalEntry = {
  id: string;
  countryCode: string;
  note: string;
  visitedDate: string;
  rating: number;
};

export type TravelData = {
  completedTasks: Record<string, string[]>;
  journalEntries: JournalEntry[];
};

export const travelStorageKey = '@travel_passport/travel_companion';

const emptyData: TravelData = { completedTasks: {}, journalEntries: [] };

function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const parsed = new Date(value + 'T00:00:00.000Z');
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

function validEntry(value: unknown): value is JournalEntry {
  if (!value || typeof value !== 'object') return false;
  const entry = value as Partial<JournalEntry>;
  return (
    typeof entry.id === 'string' &&
    entry.id.length > 0 &&
    typeof entry.countryCode === 'string' &&
    /^[A-Z]{3}$/.test(entry.countryCode) &&
    typeof entry.note === 'string' &&
    entry.note.trim().length > 0 &&
    isDate(entry.visitedDate) &&
    Number.isInteger(entry.rating) &&
    (entry.rating ?? 0) >= 1 &&
    (entry.rating ?? 0) <= 5
  );
}

export async function loadTravelData(): Promise<TravelData> {
  try {
    const stored = await getJSON<unknown>(travelStorageKey);
    if (!stored || typeof stored !== 'object') return emptyData;
    const value = stored as Partial<TravelData>;
    const completedTasks: Record<string, string[]> = {};
    if (value.completedTasks && typeof value.completedTasks === 'object') {
      Object.entries(value.completedTasks).forEach(([code, ids]) => {
        if (/^[A-Z]{3}$/.test(code) && Array.isArray(ids)) {
          completedTasks[code] = [
            ...new Set(
              ids.filter((id): id is string => typeof id === 'string'),
            ),
          ];
        }
      });
    }
    return {
      completedTasks,
      journalEntries: Array.isArray(value.journalEntries)
        ? value.journalEntries.filter(validEntry)
        : [],
    };
  } catch {
    return emptyData;
  }
}

let pendingWrite: Promise<void> = Promise.resolve();

export function saveTravelData(data: TravelData): Promise<void> {
  const value = JSON.stringify(data);
  pendingWrite = pendingWrite
    .catch(() => undefined)
    .then(() => saveJSON(travelStorageKey, JSON.parse(value) as TravelData));
  return pendingWrite;
}
