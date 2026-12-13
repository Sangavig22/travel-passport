import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { MainStackParamList } from './types';
import { MainTabs } from './MainTabs';
import { colors } from '../theme/tokens';
import { useTheme } from '../theme/ThemeProvider';
import { CountryDetailsScreen } from '../features/countries/screens/CountryDetailsScreen';
import {
  AttractionsScreen,
  CultureScreen,
  TravelGuideScreen,
  TravelJournalScreen,
} from '../features/travel/screens/TravelScreens';

const Stack = createNativeStackNavigator<MainStackParamList>();

export function MainNavigator() {
  useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.primary,
        headerTitleStyle: { color: colors.primary, fontWeight: '700' },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={MainTabs}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CountryDetails"
        component={CountryDetailsScreen}
        options={{ title: 'Country details' }}
      />
      <Stack.Screen
        name="Attractions"
        component={AttractionsScreen}
        options={{ title: 'Attractions & places' }}
      />
      <Stack.Screen
        name="Culture"
        component={CultureScreen}
        options={{ title: 'Culture & heritage' }}
      />
      <Stack.Screen
        name="TravelGuide"
        component={TravelGuideScreen}
        options={{ title: 'Travel guide' }}
      />
      <Stack.Screen
        name="TravelJournal"
        component={TravelJournalScreen}
        options={{ title: 'My travel journal' }}
      />
    </Stack.Navigator>
  );
}
