import { configureStore } from '@reduxjs/toolkit';
import { countriesApi } from '../src/features/countries/api/countriesApi';
import {
  parseCountryPage,
  parseV5CountryDetails,
} from '../src/features/countries/utils/countryParsing';

jest.mock('../src/features/countries/api/runtimeConfig', () => ({
  restCountriesApiKey: 'unit-test-key',
}));

const norwayV5 = {
  names: { common: 'Norway', official: 'Kingdom of Norway' },
  codes: { alpha_2: 'NO', alpha_3: 'NOR' },
  capitals: [{ name: 'Oslo' }],
  region: 'Europe',
  subregion: 'Northern Europe',
  continents: ['Europe'],
  population: 5_488_984,
  area: { kilometers: 385_207, miles: 148_729 },
  languages: [
    { iso_639_3: 'nor', english_name: 'Norwegian', native_name: 'Norsk' },
  ],
  currencies: { NOK: { name: 'Norwegian krone', symbol: 'kr' } },
  calling_codes: ['47'],
  timezones: ['UTC+01:00'],
  coordinates: { lat: 62, lng: 10 },
  borders: ['FIN', 'SWE'],
  flag: {
    url_png: 'https://flags.example/no.png',
    url_svg: 'https://flags.example/no.svg',
    description: 'Red flag with a blue cross outlined in white.',
  },
  links: {
    google_maps: 'https://maps.example/no',
    open_street_maps: 'https://osm.example/no',
  },
  tlds: ['.no'],
};

function v5Page(
  objects: unknown[],
  { total = objects.length, offset = 0, more = false } = {},
) {
  return {
    data: {
      objects,
      meta: { total, count: objects.length, limit: 100, offset, more },
    },
  };
}

function createTestStore() {
  return configureStore({
    reducer: { [countriesApi.reducerPath]: countriesApi.reducer },
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware().concat(countriesApi.middleware),
  });
}

const store = createTestStore();

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function requestFromFetchCall(call: [RequestInfo | URL, RequestInit?]) {
  const input = call[0];
  return input instanceof Request
    ? input
    : new Request(
        typeof input === 'string' ? input : input.toString(),
        call[1],
      );
}

const activeQueries: Array<{ unsubscribe: () => void }> = [];

function trackQuery<T extends { unsubscribe: () => void }>(query: T): T {
  activeQueries.push(query);
  return query;
}

beforeEach(() => {
  // This suite does not render UI; avoid the preset's deferred animation frame
  // timer surviving into the next test environment.
  jest.spyOn(globalThis, 'requestAnimationFrame').mockImplementation(() => 0);
});

afterEach(async () => {
  activeQueries.splice(0).forEach(query => query.unsubscribe());
  store.dispatch(countriesApi.util.resetApiState());
  jest.restoreAllMocks();
  await new Promise<void>(resolve => setTimeout(() => resolve(), 0));
});

describe('REST Countries v5 API adapter', () => {
  test('parses paginated v5 envelopes and safely handles missing optional fields', () => {
    const minimalCountry = {
      names: { common: 'Nauru' },
      codes: { alpha_3: 'NRU' },
    };
    const arrayCurrencyCountry = parseV5CountryDetails(
      v5Page([
        {
          ...norwayV5,
          currencies: [{ code: 'NOK', name: 'Norwegian krone', symbol: 'kr' }],
        },
      ]),
    );
    expect(arrayCurrencyCountry.currencies).toEqual({
      NOK: { name: 'Norwegian krone', symbol: 'kr' },
    });

    const parsedPage = parseCountryPage(
      v5Page([minimalCountry], { total: 4, more: true }),
    );

    expect(parsedPage).toMatchObject({
      count: 1,
      total: 4,
      more: true,
      countries: [
        {
          name: { common: 'Nauru' },
          cca3: 'NRU',
          flags: {},
        },
      ],
    });
    expect(parsedPage.countries[0].area).toBeUndefined();
    expect(parsedPage.countries[0].capital).toBeUndefined();
    expect(() => parseV5CountryDetails(v5Page([]))).toThrow(
      'Country service returned invalid country data.',
    );
  });

  test('loads every list page with Bearer auth and respects the free page size', async () => {
    const secondCountry = {
      ...norwayV5,
      names: { common: 'Sweden', official: 'Kingdom of Sweden' },
      codes: { alpha_2: 'SE', alpha_3: 'SWE' },
    };
    const fetchMock = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        jsonResponse(v5Page([norwayV5], { total: 2, more: true })),
      )
      .mockResolvedValueOnce(
        jsonResponse(
          v5Page([secondCountry], { total: 2, offset: 1, more: false }),
        ),
      );

    const countries = await trackQuery(
      store.dispatch(countriesApi.endpoints.getCountries.initiate()),
    ).unwrap();

    expect(countries.countries.map(country => country.cca3)).toEqual([
      'NOR',
      'SWE',
    ]);
    expect(countries.total).toBe(2);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const firstRequest = requestFromFetchCall(fetchMock.mock.calls[0]);
    const secondRequest = requestFromFetchCall(fetchMock.mock.calls[1]);
    expect(firstRequest.url).toContain('?limit=100&offset=0');
    expect(secondRequest.url).toContain('?limit=100&offset=1');
    expect(firstRequest.headers.get('Authorization')).toBe(
      'Bearer unit-test-key',
    );
  });

  test('looks up details by alpha-3 code and maps v5 fields to the app model', async () => {
    const fetchMock = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(v5Page([norwayV5])));
    const country = await trackQuery(
      store.dispatch(countriesApi.endpoints.getCountryByCode.initiate('NOR')),
    ).unwrap();

    expect(requestFromFetchCall(fetchMock.mock.calls[0]).url).toContain(
      '/codes.alpha_3/NOR',
    );
    expect(country).toMatchObject({
      name: { common: 'Norway', official: 'Kingdom of Norway' },
      cca2: 'NO',
      cca3: 'NOR',
      capital: ['Oslo'],
      population: 5_488_984,
      area: 385_207,
      languages: { nor: 'Norwegian' },
      currencies: { NOK: { name: 'Norwegian krone', symbol: 'kr' } },
      idd: { root: '+47', suffixes: [] },
      tld: ['.no'],
      latlng: [62, 10],
      flags: {
        png: 'https://flags.example/no.png',
        svg: 'https://flags.example/no.svg',
        alt: 'Red flag with a blue cross outlined in white.',
      },
    });
  });

  test('looks up two-letter codes by alpha-2', async () => {
    const fetchMock = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(v5Page([norwayV5])));
    await trackQuery(
      store.dispatch(countriesApi.endpoints.getCountryByCode.initiate('NO')),
    ).unwrap();

    expect(requestFromFetchCall(fetchMock.mock.calls[0]).url).toContain(
      '/codes.alpha_2/NO',
    );
  });

  test('surfaces API authentication errors for an invalid key', async () => {
    jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        jsonResponse({ errors: [{ code: 'auth.invalid_key' }] }, 401),
      );
    await expect(
      trackQuery(
        store.dispatch(countriesApi.endpoints.getCountries.initiate()),
      ).unwrap(),
    ).rejects.toMatchObject({ status: 401 });
  });

  test('surfaces server errors without treating them as empty country data', async () => {
    jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        jsonResponse({ errors: [{ code: 'server.unavailable' }] }, 500),
      );
    await expect(
      trackQuery(
        store.dispatch(countriesApi.endpoints.getCountries.initiate()),
      ).unwrap(),
    ).rejects.toMatchObject({ status: 500 });
  });
});
