import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppSelector } from '../app/hooks';
import { LoadingIndicator } from '../components/shared/LoadingIndicator';
import type { RootStackParamList } from './types';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';
import { useTheme } from '../theme/ThemeProvider';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  useTheme();
  const { isInitializing, isAuthenticated } = useAppSelector(
    state => state.auth,
  );
  const favouritesHydrated = useAppSelector(
    state => state.favourites.isHydrated,
  );
  const visitedHydrated = useAppSelector(state => state.visited.isHydrated);
  const travelHydrated = useAppSelector(state => state.travel.isHydrated);
  if (
    isInitializing ||
    !favouritesHydrated ||
    !visitedHydrated ||
    !travelHydrated
  )
    return <LoadingIndicator />;
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <Stack.Screen name="MainApplication" component={MainNavigator} />
      ) : (
        <Stack.Screen name="Authentication" component={AuthNavigator} />
      )}
    </Stack.Navigator>
  );
}
