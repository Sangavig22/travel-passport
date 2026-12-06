import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { MainTabParamList } from './types';
import { DiscoverScreen } from '../features/countries/screens/DiscoverScreen';
import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { AppIcon } from '../components/shared/AppIcon';
import { colors } from '../theme/tokens';

const Tab = createBottomTabNavigator<MainTabParamList>();

function DiscoverTabIcon({ color, size }: { color: string; size: number }) {
  return <AppIcon name="compass" color={color} size={size} />;
}

function FavouritesTabIcon({ color, size }: { color: string; size: number }) {
  return <AppIcon name="heart" color={color} size={size} />;
}

export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
      }}
    >
      <Tab.Screen
        name="Discover"
        component={DiscoverScreen}
        options={{ tabBarIcon: DiscoverTabIcon }}
      />
      <Tab.Screen
        name="Favourites"
        component={FavouritesScreen}
        options={{ tabBarIcon: FavouritesTabIcon }}
      />
    </Tab.Navigator>
  );
}
