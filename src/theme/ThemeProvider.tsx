import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import { useColorScheme } from 'react-native';
import { getActiveTheme, setActiveTheme, type ThemeMode } from './tokens';

const STORAGE_KEY = '@travel-passport/theme-mode';
type ThemeContextValue = {
  mode: ThemeMode;
  toggleTheme: () => void;
};
const ThemeContext = createContext<ThemeContextValue>({
  mode: 'light',
  toggleTheme: () => undefined,
});

export function ThemeProvider({ children }: PropsWithChildren) {
  const systemMode = useColorScheme() === 'dark' ? 'dark' : 'light';
  const [preference, setPreference] = useState<ThemeMode | 'system'>('system');
  const mode = preference === 'system' ? systemMode : preference;

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then(value => {
        if (active && (value === 'light' || value === 'dark')) {
          setPreference(value);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => setActiveTheme(mode), [mode]);

  const toggleTheme = useCallback(() => {
    const next = getActiveTheme() === 'dark' ? 'light' : 'dark';
    setPreference(next);
    setActiveTheme(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => undefined);
  }, []);

  const value = useMemo(() => ({ mode, toggleTheme }), [mode, toggleTheme]);
  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
