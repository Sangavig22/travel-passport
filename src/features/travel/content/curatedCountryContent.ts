export type CuratedFact = {
  title: string;
  description: string;
  source: string;
  sourceUrl: string;
};

export type CuratedAttraction = CuratedFact & {
  category: 'Historical' | 'Cultural' | 'Nature' | 'Architecture' | 'Landmark';
  icon: 'map-pin' | 'globe' | 'home' | 'compass';
};

const jnto = 'https://www.japan.travel/en';

export const curatedAttractions: Record<string, CuratedAttraction[]> = {
  JPN: [
    {
      title: 'Mount Fuji',
      category: 'Nature',
      icon: 'globe',
      description:
        'A volcanic mountain with long-standing spiritual significance and a place in Japanese art.',
      source: 'Japan National Tourism Organization',
      sourceUrl: `${jnto}/spot/1308/`,
    },
    {
      title: 'Historic Monuments of Ancient Kyoto',
      category: 'Historical',
      icon: 'home',
      description:
        'A group of seventeen historic sites illustrating Kyoto’s role in Japanese architecture and garden design.',
      source: 'UNESCO World Heritage Centre',
      sourceUrl: 'https://whc.unesco.org/en/list/688/',
    },
    {
      title: 'Gion Festival',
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
