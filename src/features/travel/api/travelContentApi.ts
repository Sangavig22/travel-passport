import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export type WikimediaCard = {
  id: number | string;
  countryCode: string;
  title: string;
  description: string;
  countryName: string;
  articleUrl: string;
  imageUrl?: string;
  imageAuthor?: string;
  imageLicense?: string;
  imageLicenseUrl?: string;
  imageSourceUrl?: string;
};

export type CountryTravelContent = {
  attractions: WikimediaCard[];
  culture: WikimediaCard[];
};

export const WIKIMEDIA_USER_AGENT =
  'TravelPassport/1.0 (https://github.com/Sangavig22/travel-passport)';

type CountryContentArgs = { countryCode: string; countryName: string };
type SearchPage = {
  id?: unknown;
  key?: unknown;
  title?: unknown;
  description?: unknown;
  excerpt?: unknown;
  thumbnail?: { url?: unknown } | null;
};
type CommonsPage = {
  imageinfo?: Array<{
    thumburl?: unknown;
    descriptionurl?: unknown;
    extmetadata?: Record<string, { value?: unknown }>;
  }>;
};

const searchBaseQuery = fetchBaseQuery({
  baseUrl: 'https://en.wikipedia.org/w/rest.php/v1/',
  prepareHeaders: headers => {
    headers.set('User-Agent', WIKIMEDIA_USER_AGENT);
    headers.set('Api-User-Agent', WIKIMEDIA_USER_AGENT);
    return headers;
  },
});

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object'
    ? (value as Record<string, unknown>)
    : undefined;
}

function cleanText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_match, code: string) =>
      String.fromCodePoint(Number(code)),
    )
    .replace(/\s+/g, ' ')
    .trim();
}

function searchPages(value: unknown): SearchPage[] {
  const pages = asRecord(value)?.pages;
  return Array.isArray(pages) ? (pages as SearchPage[]) : [];
}

function isRelevant(page: SearchPage, countryName: string): boolean {
  const country = countryName.trim().toLocaleLowerCase();
  if (!country) return false;
  const text = [page.title, page.description, page.excerpt]
    .map(cleanText)
    .join(' ')
    .toLocaleLowerCase();
  return text.includes(country);
}

function pageKey(page: SearchPage): string | undefined {
  if (typeof page.key === 'string' && page.key.trim()) return page.key;
  if (typeof page.title === 'string' && page.title.trim())
    return page.title.replace(/ /g, '_');
  return undefined;
}

export function parseRelevantSearchResults(
  value: unknown,
  countryName: string,
): SearchPage[] {
  return searchPages(value)
    .filter(page => isRelevant(page, countryName) && pageKey(page))
    .filter(
      (page, index, all) =>
        all.findIndex(candidate => pageKey(candidate) === pageKey(page)) ===
        index,
    );
}

export function isBroadAttractionList(page: SearchPage): boolean {
  return /^(?:tourism in .+|lists? of .+|tourist attractions?)$/i.test(
    cleanText(page.title),
  );
}

function imageFileTitle(url: string): string | undefined {
  try {
    const path = new URL(url, 'https://upload.wikimedia.org').pathname;
    if (!path.includes('/wikipedia/commons/thumb/')) return undefined;
    const filename = decodeURIComponent(path.split('/').pop() ?? '').replace(
      /^\d+px-/,
      '',
    );
    return filename && /\.(jpe?g|png|svg|webp|gif)$/i.test(filename)
      ? `File:${filename}`
      : undefined;
  } catch {
    return undefined;
  }
}

function metadataString(
  metadata: Record<string, { value?: unknown }> | undefined,
  key: string,
): string | undefined {
  const value = metadata?.[key]?.value;
  const text = cleanText(value);
  return text || undefined;
}

export function normalizeWikimediaImageUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  try {
    const normalizedValue = value.replace(
      /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/thumb\//i,
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/',
    );
    const url = new URL(normalizedValue);
    if (
      url.protocol !== 'https:' ||
      !['thumb.wikimedia.org', 'upload.wikimedia.org'].includes(url.hostname)
    ) {
      return undefined;
    }
    return url.toString();
  } catch {
    return undefined;
  }
}

export function parseCommonsImageMetadata(
  value: unknown,
): Pick<
  WikimediaCard,
  | 'imageUrl'
  | 'imageAuthor'
  | 'imageLicense'
  | 'imageLicenseUrl'
  | 'imageSourceUrl'
> {
  const pages = asRecord(asRecord(value)?.query)?.pages;
  const page =
    pages && typeof pages === 'object'
      ? Object.values(pages as Record<string, unknown>)
          .map(asRecord)
          .find(Boolean)
      : undefined;
  const info = (page as CommonsPage | undefined)?.imageinfo?.[0];
  const meta = info?.extmetadata;
  const license = metadataString(meta, 'LicenseShortName');
  const licenseUrl = metadataString(meta, 'LicenseUrl');
  const author =
    metadataString(meta, 'Artist') ?? metadataString(meta, 'Credit');
  const imageUrl = normalizeWikimediaImageUrl(info?.thumburl);
  const imageSourceUrl =
    typeof info?.descriptionurl === 'string' ? info.descriptionurl : undefined;
  if (!imageUrl || !imageSourceUrl || !author || !license || !licenseUrl)
    return {};
  return {
    imageUrl,
    imageAuthor: author,
    imageLicense: license,
    imageLicenseUrl: licenseUrl,
    imageSourceUrl,
  };
}

async function imageMetadata(
  url: string,
): Promise<
  Pick<
    WikimediaCard,
    | 'imageUrl'
    | 'imageAuthor'
    | 'imageLicense'
    | 'imageLicenseUrl'
    | 'imageSourceUrl'
  >
> {
  const fileTitle = imageFileTitle(url);
  if (!fileTitle) return {};
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    prop: 'imageinfo',
    iiprop: 'url|extmetadata',
    iiurlwidth: '900',
    titles: fileTitle,
    origin: '*',
  });
  let response: Response;
  try {
    response = await fetch(
      `https://commons.wikimedia.org/w/api.php?${params.toString()}`,
      {
        headers: {
          'User-Agent': WIKIMEDIA_USER_AGENT,
          'Api-User-Agent': WIKIMEDIA_USER_AGENT,
        },
      },
    );
  } catch {
    return {};
  }
  if (!response.ok) return {};
  let responseData: unknown;
  try {
    responseData = await response.json();
  } catch {
    return {};
  }
  return parseCommonsImageMetadata(responseData);
}

async function mapPages(
  pages: SearchPage[],
  countryCode: string,
  countryName: string,
): Promise<WikimediaCard[]> {
  const uniquePages = parseRelevantSearchResults({ pages }, countryName).slice(
    0,
    5,
  );
  return Promise.all(
    uniquePages.map(async page => {
      const key = pageKey(page)!;
      const imageUrl =
        typeof page.thumbnail?.url === 'string'
          ? page.thumbnail.url
          : undefined;
      const image = imageUrl ? await imageMetadata(imageUrl) : {};
      return {
        id: typeof page.id === 'number' ? page.id : key,
        countryCode,
        title: cleanText(page.title) || key.replace(/_/g, ' '),
        description: (
          cleanText(page.excerpt) || cleanText(page.description)
        ).slice(0, 260),
        countryName,
        articleUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(
          key,
        ).replace(/%2F/gi, '/')}`,
        ...image,
      };
    }),
  );
}

export const travelContentApi = createApi({
  reducerPath: 'travelContentApi',
  baseQuery: searchBaseQuery,
  endpoints: builder => ({
    getCountryTravelContent: builder.query<
      CountryTravelContent,
      CountryContentArgs
    >({
      async queryFn(
        { countryCode, countryName },
        _api,
        _extraOptions,
        fetchWithBQ,
      ) {
        const normalizedCode = countryCode.trim().toUpperCase();
        if (!/^[A-Z]{3}$/.test(normalizedCode) || !countryName.trim()) {
          return {
            error: {
              status: 'CUSTOM_ERROR',
              error: 'A valid country name and ISO alpha-3 code are required.',
            },
          };
        }
        const attractionQuery = `tourist attractions ${countryName}`;
        const cultureQuery = `culture heritage ${countryName}`;
        const [attractionsResult, cultureResult] = await Promise.all([
          fetchWithBQ(
            `search/page?q=${encodeURIComponent(attractionQuery)}&limit=10`,
          ),
          fetchWithBQ(
            `search/page?q=${encodeURIComponent(cultureQuery)}&limit=10`,
          ),
        ]);
        if (attractionsResult.error) return { error: attractionsResult.error };
        if (cultureResult.error) return { error: cultureResult.error };
        const attractionPages = searchPages(attractionsResult.data).filter(
          page => !isBroadAttractionList(page),
        );
        const [attractions, culture] = await Promise.all([
          mapPages(attractionPages, normalizedCode, countryName),
          mapPages(
            searchPages(cultureResult.data),
            normalizedCode,
            countryName,
          ),
        ]);
        return { data: { attractions, culture } };
      },
      keepUnusedDataFor: 1800,
    }),
  }),
});

export const { useGetCountryTravelContentQuery } = travelContentApi;
