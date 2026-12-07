import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { parseCountries, parseCountryDetails } from '../utils/countryParsing';
import type { Country } from '../types/country';

const listFields =
  'name,cca2,cca3,capital,region,subregion,population,flags,coatOfArms';

export const countriesApi = createApi({
  reducerPath: 'countriesApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://restcountries.com/v3.1/' }),
  tagTypes: ['Country'],
  endpoints: builder => ({
    getCountries: builder.query<Country[], void>({
      query: () => `all?fields=${listFields}`,
      transformResponse: (response: unknown) => parseCountries(response),
      providesTags: result =>
        result
          ? [
              { type: 'Country', id: 'LIST' },
              ...result.map(country => ({
                type: 'Country' as const,
                id: country.cca3,
              })),
            ]
          : [{ type: 'Country', id: 'LIST' }],
      keepUnusedDataFor: 300,
    }),
    getCountryByCode: builder.query<Country, string>({
      query: code => `alpha/${encodeURIComponent(code)}`,
      transformResponse: (response: unknown) => parseCountryDetails(response),
      providesTags: (_result, _error, code) => [{ type: 'Country', id: code }],
      keepUnusedDataFor: 300,
    }),
  }),
});

export const { useGetCountriesQuery, useGetCountryByCodeQuery } = countriesApi;
