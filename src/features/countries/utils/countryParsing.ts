import type { Country, CountryFlags, CountryName } from '../types/country';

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
