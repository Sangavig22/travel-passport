import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import {
  visitedCountryAdded,
  visitedCountryRemoved,
} from '../state/visitedSlice';

export function useVisitedCountry(countryCode: string) {
  const dispatch = useAppDispatch();
  const normalizedCode = countryCode.toUpperCase();
  const isVisited = useAppSelector(state =>
    state.visited.countryCodes.includes(normalizedCode),
  );
  const isHydrated = useAppSelector(state => state.visited.isHydrated);

  const toggleVisited = useCallback(() => {
    if (!isHydrated) return;
    dispatch(
      isVisited
        ? visitedCountryRemoved(normalizedCode)
        : visitedCountryAdded(normalizedCode),
    );
  }, [dispatch, isHydrated, isVisited, normalizedCode]);

  return { isVisited, isHydrated, toggleVisited };
}
