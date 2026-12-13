export type CountryName = {
  common: string;
  official?: string;
};

export type CountryFlags = {
  png?: string;
  svg?: string;
  alt?: string;
};

export type CountryCurrency = { name?: string; symbol?: string };
export type CountryMaps = { googleMaps?: string; openStreetMaps?: string };

/** The country fields requested by the app; API fields may be absent. */
export type Country = {
  name: CountryName;
  cca2?: string;
  cca3: string;
  capital?: string[];
  region?: string;
  subregion?: string;
  population?: number;
  flags: CountryFlags;
  coatOfArms?: { png?: string; svg?: string };
  tld?: string[];
  currencies?: Record<string, CountryCurrency>;
  languages?: Record<string, string>;
  idd?: { root?: string; suffixes?: string[] };
  timezones?: string[];
  continents?: string[];
  area?: number;
  borders?: string[];
  latlng?: number[];
  maps?: CountryMaps;
};

export type CountryCatalogue = {
  countries: Country[];
  total: number;
};
