import type { Country } from '../types/country';
import type { CountryRegion } from '../types/region';

export function filterCountries(
  countries: Country[],
  query: string,
  region: CountryRegion,
): Country[] {
  const normalizedQuery = query.trim().toLowerCase();
  return countries.filter(country => {
    const matchesName = country.name.common
      .toLowerCase()
      .includes(normalizedQuery);
    const matchesRegion = region === 'All' || country.region === region;
    return matchesName && matchesRegion;
  });
}
