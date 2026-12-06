import { StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '../../../components/shared/AppButton';
import { AppText } from '../../../components/shared/AppText';
import { ScreenContainer } from '../../../components/shared/ScreenContainer';
import { spacing } from '../../../theme/tokens';
import type { AuthStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

export function WelcomeScreen({ navigation }: Props) {
  return (
    <ScreenContainer style={styles.container}>
      <AppText variant="heading">Travel Passport</AppText>
      <AppText style={styles.subtitle}>
        Discover the world. Collect experiences.
      </AppText>
      <AppButton
        title="Explore as guest"
        onPress={() => navigation.getParent()?.navigate('MainApplication')}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: { justifyContent: 'center', gap: spacing.medium },
  subtitle: { marginBottom: spacing.large },
});
