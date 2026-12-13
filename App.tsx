import { NavigationContainer } from '@react-navigation/native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/navigation/RootNavigator';
import { store } from './src/app/store';
import { restoreSession } from './src/features/auth/state/authSlice';
import { hydrateFavourites } from './src/features/favourites/state/favouritesSlice';
import { hydrateVisitedCountries } from './src/features/visited/state/visitedSlice';
import { hydrateTravelData } from './src/features/travel/state/travelSlice';
import { useEffect } from 'react';

function AppContent() {
  useEffect(() => {
    store.dispatch(restoreSession()).then(() => undefined);
    store.dispatch(hydrateFavourites()).then(() => undefined);
    store.dispatch(hydrateVisitedCountries()).then(() => undefined);
    store.dispatch(hydrateTravelData()).then(() => undefined);
  }, []);
  return (
    <NavigationContainer>
      <RootNavigator />
    </NavigationContainer>
  );
}

function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <AppContent />
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
