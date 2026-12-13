import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import { RootNavigator } from './src/navigation/RootNavigator';
import { store } from './src/app/store';
import { restoreSession } from './src/features/auth/state/authSlice';
import { hydrateFavourites } from './src/features/favourites/state/favouritesSlice';
import { hydrateVisitedCountries } from './src/features/visited/state/visitedSlice';
import { hydrateTravelData } from './src/features/travel/state/travelSlice';
import { useEffect } from 'react';
import { ThemeProvider, useTheme } from './src/theme/ThemeProvider';
import { colors } from './src/theme/tokens';

function AppContent() {
  const { mode } = useTheme();
  useEffect(() => {
    store.dispatch(restoreSession()).then(() => undefined);
    store.dispatch(hydrateFavourites()).then(() => undefined);
    store.dispatch(hydrateVisitedCountries()).then(() => undefined);
    store.dispatch(hydrateTravelData()).then(() => undefined);
  }, []);
  return (
    <>
      <StatusBar
        barStyle={mode === 'dark' ? 'light-content' : 'dark-content'}
      />
      <NavigationContainer
        theme={{
          ...(mode === 'dark' ? DarkTheme : DefaultTheme),
          colors: {
            ...(mode === 'dark' ? DarkTheme.colors : DefaultTheme.colors),
            primary: colors.primary,
            background: colors.background,
            card: colors.surface,
            text: colors.textPrimary,
            border: colors.border,
            notification: colors.accent,
          },
        }}
      >
        <RootNavigator />
      </NavigationContainer>
    </>
  );
}

function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AppContent />
        </ThemeProvider>
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
