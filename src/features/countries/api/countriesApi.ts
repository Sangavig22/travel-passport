import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import {
  parseCountryPage,
  parseV5CountryDetails,
} from '../utils/countryParsing';
import type { Country, CountryCatalogue } from '../types/country';
import { restCountriesApiKey } from './runtimeConfig';

const pageSize = 100;
const baseUrl = 'https://api.restcountries.com/countries/v5';

function authenticationError() {
  return {
    status: 'CUSTOM_ERROR' as const,
    error:
      'REST Countries API key is missing. Configure it in the local .env file.',
  };
}

const baseQuery = fetchBaseQuery({
  baseUrl,
  prepareHeaders: headers => {
    if (restCountriesApiKey)
      headers.set('Authorization', `Bearer ${restCountriesApiKey}`);
    return headers;
  },
});

export const countriesApi = createApi({
  reducerPath: 'countriesApi',
  baseQuery,
  tagTypes: ['Country'],
  endpoints: builder => ({
    getCountries: builder.query<CountryCatalogue, void>({
      async queryFn(_arg, _api, _extraOptions, fetchWithBQ) {
        if (!restCountriesApiKey) return { error: authenticationError() };

        const countries: Country[] = [];
        let offset = 0;
        let total = 0;

        while (true) {
          const result = await fetchWithBQ(
            `?limit=${pageSize}&offset=${offset}`,
          );
          if (result.error) return { error: result.error };

          try {
            const page = parseCountryPage(result.data);
            countries.push(...page.countries);
            total = page.total;
            offset += page.count;
            if (!page.more) return { data: { countries, total } };
            if (page.count === 0 || offset >= page.total) {
              return {
                error: {
                  status: 'CUSTOM_ERROR',
                  error:
                    'Country service returned inconsistent pagination data.',
                },
              };
            }
          } catch (error) {
            return {
              error: {
                status: 'CUSTOM_ERROR',
                error:
                  error instanceof Error
                    ? error.message
                    : 'Country service returned invalid country data.',
              },
            };
          }
        }
      },
      providesTags: result =>
        result
          ? [
              { type: 'Country', id: 'LIST' },
              ...result.countries.map(country => ({
                type: 'Country' as const,
                id: country.cca3,
              })),
            ]
          : [{ type: 'Country', id: 'LIST' }],
      keepUnusedDataFor: 300,
    }),
    getCountryByCode: builder.query<Country, string>({
      queryFn: async (code, _api, _extraOptions, fetchWithBQ) => {
        if (!restCountriesApiKey) return { error: authenticationError() };
        const normalizedCode = code.trim();
        const property = normalizedCode.length === 2 ? 'alpha_2' : 'alpha_3';
        const response = await fetchWithBQ(
          `codes.${property}/${encodeURIComponent(normalizedCode)}`,
        );
        if (response.error) return { error: response.error };
        try {
          return { data: parseV5CountryDetails(response.data) };
        } catch (error) {
          return {
            error: {
              status: 'CUSTOM_ERROR',
              error:
                error instanceof Error
                  ? error.message
                  : 'Country service returned invalid country data.',
            },
          };
        }
      },
      providesTags: (_result, _error, code) => [{ type: 'Country', id: code }],
      keepUnusedDataFor: 300,
    }),
  }),
});

export const { useGetCountriesQuery, useGetCountryByCodeQuery } = countriesApi;
