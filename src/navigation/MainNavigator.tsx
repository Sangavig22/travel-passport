import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { MainStackParamList } from './types';
import { MainTabs } from './MainTabs';
import { CountryDetailsScreen } from '../features/countries/screens/CountryDetailsScreen';

const Stack = createNativeStackNavigator<MainStackParamList>();

export function MainNavigator() {
  return (
    <Stack.Navigator>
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
    </Stack.Navigator>
  );
}
