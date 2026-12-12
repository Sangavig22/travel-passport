import AsyncStorage from '@react-native-async-storage/async-storage';

export const favouritesStorageKey = '@travel_passport/favourites';

function normalizeCodes(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const codes = value.flatMap(item => {
    if (typeof item !== 'string') return [];
    const code = item.trim().toUpperCase();
    return /^[A-Z]{3}$/.test(code) ? [code] : [];
  });
  return [...new Set(codes)];
}

export async function loadFavourites(): Promise<string[]> {
  const stored = await AsyncStorage.getItem(favouritesStorageKey);
  if (stored === null) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(stored);
  } catch {
    await AsyncStorage.removeItem(favouritesStorageKey);
    return [];
  }

  const codes = normalizeCodes(parsed);
  if (!Array.isArray(parsed)) {
    await AsyncStorage.removeItem(favouritesStorageKey);
  }
  return codes;
}

let pendingWrite: Promise<void> = Promise.resolve();

export function saveFavourites(countryCodes: string[]): Promise<void> {
  const value = JSON.stringify(normalizeCodes(countryCodes));
  pendingWrite = pendingWrite
    .catch(() => undefined)
    .then(() => AsyncStorage.setItem(favouritesStorageKey, value));
  return pendingWrite;
}

export function clearFavourites(): Promise<void> {
  pendingWrite = pendingWrite
    .catch(() => undefined)
    .then(() => AsyncStorage.removeItem(favouritesStorageKey));
  return pendingWrite;
}
