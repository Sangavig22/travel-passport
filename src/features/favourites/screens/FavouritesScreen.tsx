import { AppText } from '../../../components/shared/AppText';
import { ScreenContainer } from '../../../components/shared/ScreenContainer';

export function FavouritesScreen() {
  return (
    <ScreenContainer>
      <AppText variant="heading">Favourites</AppText>
      <AppText>Your saved countries will appear here.</AppText>
    </ScreenContainer>
  );
}
