import type {
  Country,
  CountryCurrency,
  CountryFlags,
  CountryMaps,
  CountryName,
} from '../types/country';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function optionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function parseName(value: unknown): CountryName | null {
  if (!isRecord(value)) return null;
  const common = optionalString(value.common);
  if (!common) return null;
  return { common, official: optionalString(value.official) };
}

function parseFlags(value: unknown): CountryFlags {
  if (!isRecord(value)) return {};
  return {
    png: optionalString(value.png),
    svg: optionalString(value.svg),
    alt: optionalString(value.alt),
  };
}

function parseStringArray(value: unknown): string[] | undefined {
  if (typeof value === 'string')
    return optionalString(value) ? [value.trim()] : undefined;
  if (!Array.isArray(value)) return undefined;
  const values = value
    .map(optionalString)
    .filter((item): item is string => !!item);
  return values.length ? values : undefined;
}

function parseStringRecord(value: unknown): Record<string, string> | undefined {
  if (!isRecord(value)) return undefined;
  const entries = Object.entries(value).filter(
    (entry): entry is [string, string] => typeof entry[1] === 'string',
  );
  return entries.length ? Object.fromEntries(entries) : undefined;
}

function parseCurrencies(
  value: unknown,
): Record<string, CountryCurrency> | undefined {
  if (!isRecord(value)) return undefined;
  const currencies = Object.entries(value).flatMap(([code, item]) => {
    if (!isRecord(item)) return [];
    return [
      [
        code,
        {
          name: optionalString(item.name),
          symbol: optionalString(item.symbol),
        },
      ] as const,
    ];
  });
  return currencies.length ? Object.fromEntries(currencies) : undefined;
}

function parseMaps(value: unknown): CountryMaps | undefined {
  if (!isRecord(value)) return undefined;
  const maps: CountryMaps = {
    googleMaps: optionalString(value.googleMaps),
    openStreetMaps: optionalString(value.openStreetMaps),
  };
  return maps.googleMaps || maps.openStreetMaps ? maps : undefined;
}

function parseDialingCode(value: unknown): Country['idd'] {
  if (!isRecord(value)) return undefined;
  const root = optionalString(value.root);
  const suffixes = parseStringArray(value.suffixes);
  return root || suffixes ? { root, suffixes } : undefined;
}

function parseNumberArray(value: unknown): number[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const values = value.filter(
    (item): item is number => typeof item === 'number' && Number.isFinite(item),
  );
  return values.length ? values : undefined;
}

export function parseCountry(value: unknown): Country | null {
  if (!isRecord(value)) return null;
  const name = parseName(value.name);
  const cca3 = optionalString(value.cca3);
  if (!name || !cca3) return null;

  const population =
    typeof value.population === 'number' &&
    Number.isFinite(value.population) &&
    value.population >= 0
      ? value.population
      : undefined;

  const coatOfArms = isRecord(value.coatOfArms)
    ? {
        png: optionalString(value.coatOfArms.png),
        svg: optionalString(value.coatOfArms.svg),
      }
    : undefined;

  return {
    name,
    cca2: optionalString(value.cca2),
    cca3,
    capital: parseStringArray(value.capital),
    region: optionalString(value.region),
    subregion: optionalString(value.subregion),
    population,
    flags: parseFlags(value.flags),
    coatOfArms,
    tld: parseStringArray(value.tld),
    currencies: parseCurrencies(value.currencies),
    languages: parseStringRecord(value.languages),
    idd: parseDialingCode(value.idd),
    timezones: parseStringArray(value.timezones),
    continents: parseStringArray(value.continents),
    area:
      typeof value.area === 'number' &&
      Number.isFinite(value.area) &&
      value.area >= 0
        ? value.area
        : undefined,
    borders: parseStringArray(value.borders),
    latlng: parseNumberArray(value.latlng),
    maps: parseMaps(value.maps),
  };
}

export function parseCountries(payload: unknown): Country[] {
  if (!Array.isArray(payload)) {
    throw new Error('Country service returned an unexpected response.');
  }
  const countries = payload
    .map(parseCountry)
    .filter((item): item is Country => !!item);
  if (payload.length > 0 && countries.length === 0) {
    throw new Error('Country service returned invalid country data.');
  }
  return countries;
}

export function parseCountryDetails(payload: unknown): Country {
  const candidate = Array.isArray(payload) ? payload[0] : payload;
  const country = parseCountry(candidate);
  if (!country)
    throw new Error('Country service returned invalid country data.');
  return country;
}
