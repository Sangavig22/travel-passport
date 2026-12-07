export type CountryName = {
  common: string;
  official?: string;
};

export type CountryFlags = {
  png?: string;
  svg?: string;
  alt?: string;
};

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
};

export type CountryDetailsRequest = { code: string };
