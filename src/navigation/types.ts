import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Welcome: undefined;
};

export type MainTabParamList = {
  Discover: undefined;
  Favourites: undefined;
};

export type MainStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  CountryDetails: { countryCode: string };
};

export type RootStackParamList = {
  Authentication: NavigatorScreenParams<AuthStackParamList> | undefined;
  MainApplication: NavigatorScreenParams<MainStackParamList> | undefined;
};
