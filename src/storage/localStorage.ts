import AsyncStorage from '@react-native-async-storage/async-storage';

export async function saveJSON<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function getJSON<T>(key: string): Promise<T | null> {
  const storedValue = await AsyncStorage.getItem(key);
  return storedValue === null ? null : (JSON.parse(storedValue) as T);
}

export async function removeItem(key: string): Promise<void> {
  await AsyncStorage.removeItem(key);
}
