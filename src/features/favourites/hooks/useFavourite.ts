import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { favouriteAdded, favouriteRemoved } from '../state/favouritesSlice';

export function useFavourite(countryCode: string) {
  const dispatch = useAppDispatch();
  const isFavourite = useAppSelector(state =>
    state.favourites.countryCodes.includes(countryCode),
  );
  const isHydrated = useAppSelector(state => state.favourites.isHydrated);

  const toggleFavourite = useCallback(() => {
    if (!isHydrated) return;
    dispatch(
      isFavourite ? favouriteRemoved(countryCode) : favouriteAdded(countryCode),
    );
  }, [countryCode, dispatch, isFavourite, isHydrated]);

  return { isFavourite, isHydrated, toggleFavourite };
}
