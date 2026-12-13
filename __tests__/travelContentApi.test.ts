import {
  isBroadAttractionList,
  normalizeWikimediaImageUrl,
  parseCommonsImageMetadata,
  parseRelevantSearchResults,
} from '../src/features/travel/api/travelContentApi';

describe('Wikipedia country result validation', () => {
  test.each([
    ['Japan', 'Mount Fuji', 'Mount Fuji is in Japan.'],
    ['Sri Lanka', 'Colombo', 'Colombo is a city in Sri Lanka.'],
    ['France', 'Paris', 'Paris is the capital city of France.'],
    ['India', 'Taj Mahal', 'The Taj Mahal is located in India.'],
  ])(
    'keeps results that identify %s and rejects unrelated pages',
    (country, title, excerpt) => {
      const pages = [
        { id: 1, key: title.replace(/ /g, '_'), title, excerpt },
        {
          id: 2,
          key: 'Unrelated',
          title: 'Unrelated place',
          excerpt: 'This article does not name the selected destination.',
        },
        {
          id: 3,
          key: 'Duplicate',
          title: 'Duplicate',
          excerpt: `A place in ${country}.`,
        },
        {
          id: 4,
          key: 'Duplicate',
          title: 'Duplicate',
          excerpt: `Another entry in ${country}.`,
        },
      ];

      expect(
        parseRelevantSearchResults({ pages }, country).map(page => page.title),
      ).toEqual([title, 'Duplicate']);
    },
  );

  test('returns no results for invalid or incomplete response structures', () => {
    expect(parseRelevantSearchResults(null, 'Japan')).toEqual([]);
    expect(
      parseRelevantSearchResults({ pages: [{ title: 'Kyoto' }] }, ''),
    ).toEqual([]);
  });

  test('drops broad attraction list pages from usable place results', () => {
    expect(
      [
        {
          title: 'List of tourist attractions in Calgary',
          key: 'List_of_tourist_attractions_in_Calgary',
          excerpt: 'Attractions in Calgary, Canada.',
        },
        {
          title: 'Mount Royal Park',
          key: 'Mount_Royal_Park',
          excerpt: 'Mount Royal Park is in Montreal, Canada.',
        },
      ]
        .filter(page => !isBroadAttractionList(page))
        .map(page => page.title),
    ).toEqual(['Mount Royal Park']);
  });
});

describe('Wikimedia Commons photo attribution', () => {
  test('uses the current Commons thumbnail host for trusted images only', () => {
    expect(
      normalizeWikimediaImageUrl(
        'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/photo.jpg/800px-photo.jpg',
      ),
    ).toBe(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/photo.jpg/800px-photo.jpg',
    );
    expect(
      normalizeWikimediaImageUrl(
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/photo.jpg/800px-photo.jpg',
      ),
    ).toBe(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/photo.jpg/800px-photo.jpg',
    );
    expect(
      normalizeWikimediaImageUrl('https://images.example.test/photo.jpg'),
    ).toBeUndefined();
    expect(
      normalizeWikimediaImageUrl('http://upload.wikimedia.org/a.jpg'),
    ).toBeUndefined();
  });

  test('requires image, author, license, and file source before displaying a photo', () => {
    const valid = {
      query: {
        pages: {
          '1': {
            imageinfo: [
              {
                thumburl: 'https://upload.wikimedia.org/thumb.jpg',
                descriptionurl:
                  'https://commons.wikimedia.org/wiki/File:Fuji.jpg',
                extmetadata: {
                  Artist: { value: '<a>Joe Jones</a>' },
                  LicenseShortName: { value: 'CC BY-SA 2.0' },
                  LicenseUrl: {
                    value: 'https://creativecommons.org/licenses/by-sa/2.0/',
                  },
                },
              },
            ],
          },
        },
      },
    };
    expect(parseCommonsImageMetadata(valid)).toEqual({
      imageUrl: 'https://upload.wikimedia.org/thumb.jpg',
      imageSourceUrl: 'https://commons.wikimedia.org/wiki/File:Fuji.jpg',
      imageAuthor: 'Joe Jones',
      imageLicense: 'CC BY-SA 2.0',
      imageLicenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
    });
    expect(
      parseCommonsImageMetadata({
        query: {
          pages: {
            '1': {
              imageinfo: [{ thumburl: 'https://example.test/a.jpg' }],
            },
          },
        },
      }),
    ).toEqual({});
  });
});
