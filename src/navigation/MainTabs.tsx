import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { MainTabParamList } from './types';
import { DiscoverScreen } from '../features/countries/screens/DiscoverScreen';
import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { PassportScreen } from '../features/visited/screens/PassportScreen';
import { AppIcon } from '../components/shared/AppIcon';
import {
  colors,
  spacing,
  createThemedStyles,
  baseColors,
} from '../theme/tokens';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { signOut } from '../features/auth/state/authSlice';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../components/shared/AppText';
import { useTheme } from '../theme/ThemeProvider';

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
  const { mode, toggleTheme } = useTheme();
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
    <View style={styles.headerActions}>
      <Pressable
        onPress={toggleTheme}
        accessibilityRole="button"
        accessibilityLabel={`Switch to ${
          mode === 'dark' ? 'light' : 'dark'
        } theme`}
        style={styles.themeToggle}
      >
        <AppIcon
          name={mode === 'dark' ? 'sun' : 'moon'}
          color={colors.primary}
          size={18}
        />
      </Pressable>
      <Pressable
        onPress={handleSignOut}
        accessibilityRole="button"
        style={styles.signOut}
      >
        <AppText color={colors.primary} style={styles.signOutLabel}>
          Sign out
        </AppText>
      </Pressable>
    </View>
  );
}

export function MainTabs() {
  useTheme();
  const user = useAppSelector(state => state.auth.user);
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: styles.tabBar,
        headerStyle: styles.header,
        headerTintColor: colors.primary,
        headerTitleStyle: styles.headerTitle,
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

const styles = createThemedStyles(
  StyleSheet.create({
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingRight: 6,
    },
    themeToggle: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    header: { backgroundColor: baseColors.surface },
    headerTitle: { color: baseColors.primary, fontWeight: '700' },
    tabBar: {
      backgroundColor: baseColors.surface,
      borderTopColor: baseColors.border,
    },
    signOut: {
      minHeight: 48,
      justifyContent: 'center',
      paddingHorizontal: spacing.small,
    },
    signOutLabel: { fontWeight: '600' },
  }),
);
