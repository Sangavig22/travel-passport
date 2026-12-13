export type CuratedFact = {
  title: string;
  description: string;
  source: string;
  sourceUrl: string;
};

export type CuratedAttraction = CuratedFact & {
  location: string;
  whyFamous: string;
  additionalInfo: string;
  imageUrl: string;
  imageAuthor: string;
  imageLicense: string;
  imageSourceUrl: string;
  category: 'Historical' | 'Cultural' | 'Nature' | 'Architecture' | 'Landmark';
  icon: 'map-pin' | 'globe' | 'home' | 'compass';
};

const jnto = 'https://www.japan.travel/en';

export const curatedAttractions: Record<string, CuratedAttraction[]> = {
  JPN: [
    {
      title: 'Mount Fuji',
      location: 'Yamanashi & Shizuoka prefectures',
      whyFamous:
        'Its cultural and spiritual significance has inspired worship and art for centuries.',
      additionalInfo:
        'The Japan National Tourism Organization identifies Mount Fuji as Japan’s highest mountain and a place of spiritual significance. Check current local guidance before planning a visit.',
      imageUrl:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/MountFuji.jpg/960px-MountFuji.jpg',
      imageAuthor: 'Joe Jones',
      imageLicense: 'CC BY-SA 2.0',
      imageSourceUrl: 'https://commons.wikimedia.org/wiki/File:MountFuji.jpg',
      category: 'Nature',
      icon: 'globe',
      description:
        'A volcanic mountain with long-standing spiritual significance and a place in Japanese art.',
      source: 'Japan National Tourism Organization',
      sourceUrl: `${jnto}/spot/1308/`,
    },
    {
      title: 'Historic Monuments of Ancient Kyoto',
      location: 'Kyoto, Kyoto Prefecture',
      whyFamous:
        'UNESCO recognizes 17 component sites for their historic architecture and garden design.',
      additionalInfo:
        'The UNESCO listing brings together temples, shrines, and a castle. The linked listing describes the protected sites and their cultural value.',
      imageUrl:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Kiyomizu-dera_1.jpg/960px-Kiyomizu-dera_1.jpg',
      imageAuthor: 'Felix Filnkössl',
      imageLicense: 'CC BY-SA 3.0',
      imageSourceUrl:
        'https://commons.wikimedia.org/wiki/File:Kiyomizu-dera_1.jpg',
      category: 'Historical',
      icon: 'home',
      description:
        'A group of seventeen historic sites illustrating Kyoto’s role in Japanese architecture and garden design.',
      source: 'UNESCO World Heritage Centre',
      sourceUrl: 'https://whc.unesco.org/en/list/688/',
    },
    {
      title: 'Gion Festival',
      location: 'Kyoto, Kyoto Prefecture',
      whyFamous:
        'It is one of Kyoto’s best-known festivals, with processions and traditions documented by JNTO.',
      additionalInfo:
        'Festival dates and events vary. The linked Japan National Tourism Organization page provides current event context; check local notices before visiting.',
      imageUrl:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/79/Gion_Matsuri.jpg/960px-Gion_Matsuri.jpg',
      imageAuthor: 'Rodrigo2803',
      imageLicense: 'CC BY-SA 4.0',
      imageSourceUrl:
        'https://commons.wikimedia.org/wiki/File:Gion_Matsuri.jpg',
      category: 'Cultural',
      icon: 'map-pin',
      description:
        'A Kyoto summer festival highlighted by Japan’s national tourism organization among the country’s major matsuri.',
      source: 'Japan National Tourism Organization',
      sourceUrl: `${jnto}/en/things-to-do/festivals-and-events/`,
    },
  ],
};

export const curatedCulture: Record<
  string,
  {
    food: CuratedFact[];
    festivals: CuratedFact[];
    heritage: CuratedFact[];
  }
> = {
  JPN: {
    food: [
      {
        title: 'Sushi and sashimi',
        description:
          'JNTO describes sushi and sashimi among the well-known forms of Japanese cuisine, alongside many regional specialties.',
        source: 'Japan National Tourism Organization',
        sourceUrl: `${jnto}/en/au/experience/cuisine/`,
      },
      {
        title: 'Ramen',
        description:
          'A popular noodle dish with regional variations; JNTO provides a guide to enjoying ramen in Japan.',
        source: 'Japan National Tourism Organization',
        sourceUrl: `${jnto}/en/au/experience/cuisine/`,
      },
    ],
    festivals: [
      {
        title: 'Japanese matsuri',
        description:
          'Local festivals are often connected with shrines and temples; events and practices vary by place and season.',
        source: 'Japan National Tourism Organization',
        sourceUrl: `${jnto}/en/things-to-do/festivals-and-events/`,
      },
    ],
    heritage: [
      {
        title: 'Kyoto’s historic monuments',
        description:
          'UNESCO describes the seventeen component sites as a record of Japanese wooden religious architecture and garden design.',
        source: 'UNESCO World Heritage Centre',
        sourceUrl: 'https://whc.unesco.org/en/list/688/',
      },
      {
        title: 'Mount Fuji and cultural heritage',
        description:
          'Mount Fuji has been a site of spiritual significance and artistic inspiration, according to Japan’s national tourism organization.',
        source: 'Japan National Tourism Organization',
        sourceUrl: `${jnto}/en/world-heritage/fujisan-sacred-place-and-source-of-artistic-inspiration/`,
      },
    ],
  },
};

export const travelChecklist = [
  { id: 'passport', label: 'Check passport validity' },
  { id: 'requirements', label: 'Research official entry requirements' },
  { id: 'accommodation', label: 'Plan accommodation' },
  { id: 'documents', label: 'Prepare travel documents' },
  { id: 'transport', label: 'Check transportation options' },
  { id: 'essentials', label: 'Prepare essential items' },
] as const;

export const curatedTravelInfo: Record<string, CuratedFact[]> = {
  JPN: [
    {
      title: 'Getting to the Mount Fuji area',
      description:
        'JNTO lists train, bus, car and air as ways to reach the Mount Fuji area. Routes and services vary; check current operator information before travel.',
      source: 'Japan National Tourism Organization',
      sourceUrl: `${jnto}/en/destinations/tokai/shizuoka/mt-fuji-area/`,
    },
  ],
};
