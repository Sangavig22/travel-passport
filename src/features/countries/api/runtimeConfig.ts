declare const process: {
  env: { REST_COUNTRIES_API_KEY?: string };
};

/**
 * This value is injected from the ignored local .env file at bundle time.
 * A key inside a React Native bundle can be extracted; use a backend proxy in
 * production applications.
 */
export const restCountriesApiKey =
  process.env.REST_COUNTRIES_API_KEY?.trim() ?? '';
