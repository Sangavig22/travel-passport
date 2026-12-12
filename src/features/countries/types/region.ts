export const countryRegions = [
  'All',
  'Africa',
  'Americas',
  'Asia',
  'Europe',
  'Oceania',
] as const;

export type CountryRegion = (typeof countryRegions)[number];
