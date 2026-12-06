import { AppText } from '../../../components/shared/AppText';
import { ScreenContainer } from '../../../components/shared/ScreenContainer';
import type { MainStackParamList } from '../../../navigation/types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

type Props = NativeStackScreenProps<MainStackParamList, 'CountryDetails'>;

export function CountryDetailsScreen({ route }: Props) {
  return (
    <ScreenContainer>
      <AppText variant="heading">Country details</AppText>
      <AppText>Country code: {route.params.countryCode}</AppText>
    </ScreenContainer>
  );
}
