import type {
  Country,
  CountryCurrency,
  CountryMaps,
  CountryName,
} from '../types/country';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function optionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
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

function parseLanguages(value: unknown): Record<string, string> | undefined {
  const record = parseStringRecord(value);
  if (record) return record;
  if (!Array.isArray(value)) return undefined;
  const languages = value.flatMap(item => {
    if (!isRecord(item)) return [];
    const name = optionalString(item.name) ?? optionalString(item.english_name);
    const code =
      optionalString(item.iso_639_3) ??
      optionalString(item.iso639_3) ??
      optionalString(item.iso_639_1) ??
      optionalString(item.code);
    return name ? [[code ?? name, name] as const] : [];
  });
  return languages.length ? Object.fromEntries(languages) : undefined;
}

function parseCurrencies(
  value: unknown,
): Record<string, CountryCurrency> | undefined {
  if (Array.isArray(value)) {
    const currencies = value.flatMap(item => {
      if (!isRecord(item)) return [];
      const code = optionalString(item.code);
      if (!code) return [];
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
    googleMaps:
      optionalString(value.google_maps) ?? optionalString(value.googleMaps),
    openStreetMaps:
      optionalString(value.open_street_maps) ??
      optionalString(value.openStreetMaps),
  };
  return maps.googleMaps || maps.openStreetMaps ? maps : undefined;
}

function parseNumberArray(value: unknown): number[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const values = value.filter(
    (item): item is number => typeof item === 'number' && Number.isFinite(item),
  );
  return values.length ? values : undefined;
}

function parseArea(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0)
    return value;
  if (isRecord(value)) {
    const kilometers = value.kilometers;
    if (
      typeof kilometers === 'number' &&
      Number.isFinite(kilometers) &&
      kilometers >= 0
    )
      return kilometers;
  }
  return undefined;
}

function parseCoordinates(value: unknown): number[] | undefined {
  if (isRecord(value)) {
    const lat = value.lat;
    const lng = value.lng;
    return typeof lat === 'number' &&
      Number.isFinite(lat) &&
      typeof lng === 'number' &&
      Number.isFinite(lng)
      ? [lat, lng]
      : undefined;
  }
  return parseNumberArray(value);
}

function parseCapitals(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return parseStringArray(value);
  const capitals = value.flatMap(item => {
    if (typeof item === 'string') return optionalString(item) ?? [];
    return isRecord(item) ? optionalString(item.name) ?? [] : [];
  });
  return capitals.length ? capitals : undefined;
}

function parseCallingCodes(value: unknown): Country['idd'] {
  const codes = parseStringArray(value);
  if (!codes?.length) return undefined;
  const normalized = codes.map(code => code.replace(/^\+/, ''));
  let commonPrefix = normalized[0];
  for (const code of normalized.slice(1)) {
    while (commonPrefix && !code.startsWith(commonPrefix))
      commonPrefix = commonPrefix.slice(0, -1);
  }
  return {
    root: `+${commonPrefix}`,
    suffixes: commonPrefix
      ? normalized.map(code => code.slice(commonPrefix.length)).filter(Boolean)
      : normalized,
  };
}

function parseLegacyName(value: unknown): CountryName | null {
  if (!isRecord(value)) return null;
  const common = optionalString(value.common);
  if (!common) return null;
  return { common, official: optionalString(value.official) };
}

function parseV5Name(value: unknown): CountryName | null {
  if (!isRecord(value)) return null;
  const common = optionalString(value.common);
  if (!common) return null;
  return { common, official: optionalString(value.official) };
}

function parseV5Country(value: Record<string, unknown>): Country | null {
  const name = parseV5Name(value.names);
  const codes = isRecord(value.codes) ? value.codes : undefined;
  const cca3 = optionalString(codes?.alpha_3);
  if (!name || !cca3) return null;

  const flag = isRecord(value.flag) ? value.flag : undefined;
  const areaValue = parseArea(value.area);
  const population =
    typeof value.population === 'number' &&
    Number.isFinite(value.population) &&
    value.population >= 0
      ? value.population
      : undefined;
  const capitals = parseCapitals(value.capitals);
  const latlng = parseCoordinates(value.coordinates);
  const maps = parseMaps(value.links);

  return {
    name,
    cca2: optionalString(codes?.alpha_2),
    cca3,
    capital: capitals,
    region: optionalString(value.region),
    subregion: optionalString(value.subregion),
    population,
    flags: {
      png: optionalString(flag?.url_png),
      svg: optionalString(flag?.url_svg),
      alt: optionalString(flag?.description),
    },
    tld: parseStringArray(value.tlds),
    currencies: parseCurrencies(value.currencies),
    languages: parseLanguages(value.languages),
    idd: parseCallingCodes(value.calling_codes),
    timezones: parseStringArray(value.timezones),
    continents: parseStringArray(value.continents),
    area: areaValue,
    borders: parseStringArray(value.borders),
    latlng,
    maps,
  };
}

// Keep support for old fixture/consumer data while all network responses use v5.
function parseLegacyCountry(value: Record<string, unknown>): Country | null {
  const name = parseLegacyName(value.name);
  const cca3 = optionalString(value.cca3);
  if (!name || !cca3) return null;

  const flagsValue = isRecord(value.flags) ? value.flags : undefined;
  const coatValue = isRecord(value.coatOfArms) ? value.coatOfArms : undefined;
  const iddValue = isRecord(value.idd) ? value.idd : undefined;
  const maps = parseMaps(value.maps);

  return {
    name,
    cca2: optionalString(value.cca2),
    cca3,
    capital: parseStringArray(value.capital),
    region: optionalString(value.region),
    subregion: optionalString(value.subregion),
    population:
      typeof value.population === 'number' &&
      Number.isFinite(value.population) &&
      value.population >= 0
        ? value.population
        : undefined,
    flags: {
      png: optionalString(flagsValue?.png),
      svg: optionalString(flagsValue?.svg),
      alt: optionalString(flagsValue?.alt),
    },
    coatOfArms: coatValue
      ? {
          png: optionalString(coatValue.png),
          svg: optionalString(coatValue.svg),
        }
      : undefined,
    tld: parseStringArray(value.tld),
    currencies: parseCurrencies(value.currencies),
    languages: parseLanguages(value.languages),
    idd: iddValue
      ? {
          root: optionalString(iddValue.root),
          suffixes: parseStringArray(iddValue.suffixes),
        }
      : undefined,
    timezones: parseStringArray(value.timezones),
    continents: parseStringArray(value.continents),
    area: parseArea(value.area),
    borders: parseStringArray(value.borders),
    latlng: parseNumberArray(value.latlng),
    maps,
  };
}

export function parseCountry(value: unknown): Country | null {
  if (!isRecord(value)) return null;
  return isRecord(value.names)
    ? parseV5Country(value)
    : parseLegacyCountry(value);
}

function parseV5Objects(payload: unknown): unknown[] {
  if (!isRecord(payload) || !isRecord(payload.data)) {
    throw new Error('Country service returned an unexpected response.');
  }
  const objects = payload.data.objects;
  if (!Array.isArray(objects)) {
    throw new Error('Country service returned an unexpected response.');
  }
  return objects;
}

export function parseCountryPage(payload: unknown): {
  countries: Country[];
  count: number;
  total: number;
  more: boolean;
} {
  const objects = parseV5Objects(payload);
  const countries = objects
    .map(parseCountry)
    .filter((country): country is Country => !!country);
  if (objects.length && !countries.length)
    throw new Error('Country service returned invalid country data.');

  const meta = (payload as { data: { meta?: unknown } }).data.meta;
  if (!isRecord(meta))
    throw new Error('Country service returned incomplete pagination data.');
  const total = meta.total;
  const count = meta.count;
  const more = meta.more;
  if (
    typeof total !== 'number' ||
    typeof count !== 'number' ||
    typeof more !== 'boolean'
  )
    throw new Error('Country service returned invalid pagination data.');
  return { countries, count, total, more };
}

export function parseCountries(payload: unknown): Country[] {
  if (Array.isArray(payload)) {
    const countries = payload
      .map(parseCountry)
      .filter((country): country is Country => !!country);
    if (payload.length && !countries.length)
      throw new Error('Country service returned invalid country data.');
    return countries;
  }
  return parseCountryPage(payload).countries;
}

export function parseCountryDetails(payload: unknown): Country {
  const candidate = Array.isArray(payload) ? payload[0] : payload;
  const country = parseCountry(candidate);
  if (!country)
    throw new Error('Country service returned invalid country data.');
  return country;
}

export function parseV5CountryDetails(payload: unknown): Country {
  const objects = parseV5Objects(payload);
  const country = parseCountry(objects[0]);
  if (!country)
    throw new Error('Country service returned invalid country data.');
  return country;
}
