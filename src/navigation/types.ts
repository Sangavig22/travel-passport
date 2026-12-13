import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = { Login: undefined; Register: undefined };
export type MainTabParamList = {
  Discover: undefined;
  Favourites: undefined;
  Passport: undefined;
};
export type MainStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  CountryDetails: { countryCode: string };
  Attractions: { countryCode: string };
  Culture: { countryCode: string };
  TravelGuide: { countryCode: string };
  TravelJournal: { countryCode: string };
};
export type RootStackParamList = {
  Authentication: NavigatorScreenParams<AuthStackParamList> | undefined;
  MainApplication: NavigatorScreenParams<MainStackParamList> | undefined;
};
