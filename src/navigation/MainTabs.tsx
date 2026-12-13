import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { MainTabParamList } from './types';
import { DiscoverScreen } from '../features/countries/screens/DiscoverScreen';
import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { PassportScreen } from '../features/visited/screens/PassportScreen';
import { AppIcon } from '../components/shared/AppIcon';
import { colors, spacing } from '../theme/tokens';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { signOut } from '../features/auth/state/authSlice';
import { Alert, Pressable, StyleSheet } from 'react-native';
import { AppText } from '../components/shared/AppText';

const Tab = createBottomTabNavigator<MainTabParamList>();

function DiscoverTabIcon({ color, size }: { color: string; size: number }) {
  return <AppIcon name="compass" color={color} size={size} />;
}

function FavouritesTabIcon({ color, size }: { color: string; size: number }) {
  return <AppIcon name="heart" color={color} size={size} />;
}

function PassportTabIcon({ color, size }: { color: string; size: number }) {
  return <AppIcon name="book-open" color={color} size={size} />;
}

function HeaderActions() {
  const dispatch = useAppDispatch();
  const handleSignOut = async () => {
    const result = await dispatch(signOut());
    if (signOut.rejected.match(result)) {
      Alert.alert(
        'Could not sign out',
        result.payload ?? 'Your secure session could not be cleared.',
      );
    }
  };

  return (
    <Pressable
      onPress={handleSignOut}
      accessibilityRole="button"
      style={styles.signOut}
    >
      <AppText color={colors.primary} style={styles.signOutLabel}>
        Sign out
      </AppText>
    </Pressable>
  );
}

export function MainTabs() {
  const user = useAppSelector(state => state.auth.user);
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        headerTitle: user?.firstName
          ? `Hello, ${user.firstName}`
          : 'Travel Passport',
        headerRight: HeaderActions,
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
      <Tab.Screen
        name="Passport"
        component={PassportScreen}
        options={{ title: 'My Passport', tabBarIcon: PassportTabIcon }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  signOut: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: spacing.small,
  },
  signOutLabel: { fontWeight: '600' },
});
