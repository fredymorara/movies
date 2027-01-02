export interface Franchise {
  slug: string;
  name: string;
  collectionIds: [number, ...number[]];
  description: string;
  intro: string;
  tvShowIds: number[];
  tmdbListId?: number;
}

export const FRANCHISES: Franchise[] = [
  {
    slug: 'star-wars',
    name: 'Star Wars',
    collectionIds: [10],
    description:
      'Explore the Star Wars films and series, from the Skywalker saga to stories across a galaxy far, far away.',
    intro:
      'A galaxy-spanning collection of heroes, rebels, Jedi, and the battles that connect their stories.',
    tvShowIds: [4194, 60554, 82856, 114461, 83867, 92830, 115036],
  },
  {
    slug: 'wizarding-world',
    name: 'Wizarding World',
    collectionIds: [1241, 435259],
    description:
      'Explore the Wizarding World films, from Harry Potter’s years at Hogwarts to Newt Scamander’s adventures.',
    intro:
      'Return to Hogwarts and travel beyond it through stories of magic, friendship, and fantastical creatures.',
    tvShowIds: [],
  },
  {
    slug: 'middle-earth',
    name: 'Middle-earth',
    collectionIds: [119, 121938],
    description:
      'Explore The Lord of the Rings and The Hobbit films, plus the television stories set in Tolkien’s Middle-earth.',
    intro:
      'From the Shire to the Lonely Mountain, follow the journeys and legends that shaped Middle-earth.',
    tvShowIds: [84773],
  },
  {
    slug: 'the-dark-knight-trilogy',
    name: 'The Dark Knight Trilogy',
    collectionIds: [263],
    description:
      'Discover Christopher Nolan’s Dark Knight trilogy and the films in its Gotham-set story.',
    intro:
      'A grounded Gotham saga about the cost of becoming a symbol and the people tested by that choice.',
    tvShowIds: [],
  },
  {
    slug: 'marvel-cinematic-universe',
    name: 'Marvel Cinematic Universe',
    collectionIds: [86311],
    description:
      'Explore the Marvel Cinematic Universe, with its interconnected superhero films and series.',
    intro:
      'Follow the heroes, teams, and turning points that bring the Marvel Cinematic Universe together.',
    tvShowIds: [
      84958, 85271, 88396, 88329, 91363, 92749, 92782, 92783, 114472, 335578,
      122226, 138501, 114471, 138505, 241388, 198178,
    ],
    tmdbListId: 145934,
  },
  {
    slug: 'dc-universe',
    name: 'DC Universe',
    collectionIds: [1540907],
    description:
      'Explore James Gunn and Peter Safran’s DC Universe across its connected films and television series.',
    intro:
      'Meet the heroes, teams, and strange corners of the new shared DC Universe.',
    tvShowIds: [219543, 110492, 95350],
    tmdbListId: 8312333,
  },
  {
    slug: 'james-bond',
    name: 'James Bond',
    collectionIds: [645],
    description:
      'Explore the James Bond films, following 007’s missions from Dr. No through No Time to Die.',
    intro:
      'A world of secret missions, memorable adversaries, ingenious gadgets, and six eras of 007.',
    tvShowIds: [],
  },
  {
    slug: 'fast-and-furious',
    name: 'Fast & Furious',
    collectionIds: [9485],
    description:
      'Follow the Fast & Furious saga through its street races, heists, globe-spanning missions, and spin-offs.',
    intro:
      'From Los Angeles street races to impossible international jobs, the crew always comes back together.',
    tvShowIds: [],
  },
  {
    slug: 'jurassic-park',
    name: 'Jurassic Park',
    collectionIds: [328],
    description:
      'Explore the Jurassic Park and Jurassic World films, where the return of the dinosaurs changes everything.',
    intro:
      'The dream of bringing dinosaurs back to life has never stayed behind the park gates.',
    tvShowIds: [],
  },
  {
    slug: 'mission-impossible',
    name: 'Mission: Impossible',
    collectionIds: [87359],
    description:
      'Follow Ethan Hunt and the Impossible Missions Force through the Mission: Impossible film series.',
    intro:
      'Impossible odds, intricate plans, and the agents willing to risk everything to stop a global threat.',
    tvShowIds: [],
  },
  {
    slug: 'transformers',
    name: 'Transformers',
    collectionIds: [8650],
    description:
      'Explore the Transformers theatrical films and the continuing battle between Autobots and Decepticons.',
    intro:
      'Two factions of transforming robots bring their ancient conflict to Earth and beyond.',
    tvShowIds: [],
  },
  {
    slug: 'the-hunger-games',
    name: 'The Hunger Games',
    collectionIds: [131635],
    description:
      'Explore The Hunger Games films, from Katniss Everdeen’s first Games to the rebellion in Panem.',
    intro:
      'In Panem, surviving the arena is only the beginning of a fight against the Capitol.',
    tvShowIds: [],
  },
  {
    slug: 'avatar',
    name: 'Avatar',
    collectionIds: [87096],
    description:
      'Journey through the Avatar films and the world of Pandora, home to the Na’vi.',
    intro:
      'Discover Pandora’s ecosystems, its people, and the struggle over the moon’s future.',
    tvShowIds: [],
  },
  {
    slug: 'pirates-of-the-caribbean',
    name: 'Pirates of the Caribbean',
    collectionIds: [295],
    description:
      'Set sail with Captain Jack Sparrow through the Pirates of the Caribbean adventure films.',
    intro:
      'Curses, sea legends, shifting loyalties, and the ever-unpredictable Captain Jack Sparrow.',
    tvShowIds: [],
  },
  {
    slug: 'planet-of-the-apes',
    name: 'Planet of the Apes',
    collectionIds: [173710, 1709],
    description:
      'Explore the Planet of the Apes films, from Caesar’s rise to the classic stories that came before.',
    intro:
      'Across generations, humans and apes struggle to decide who will shape the planet’s future.',
    tvShowIds: [],
  },
  {
    slug: 'x-men',
    name: 'X-Men',
    collectionIds: [748],
    description:
      'Explore the X-Men films, following a team of mutants caught between fear, conflict, and coexistence.',
    intro:
      'A group of mutants fights to protect a world that often fears what makes them different.',
    tvShowIds: [],
  },
  {
    slug: 'alien',
    name: 'Alien',
    collectionIds: [8091],
    description:
      'Explore the Alien films and the terrifying encounters that define this science-fiction horror saga.',
    intro:
      'In the cold reaches of space, one hostile life-form turns survival into a nightmare.',
    tvShowIds: [],
  },
  {
    slug: 'predator',
    name: 'Predator',
    collectionIds: [399],
    description:
      'Follow the Predator films, where human survivors face an extraterrestrial hunter.',
    intro:
      'From the jungle to distant worlds, the hunt changes with every encounter.',
    tvShowIds: [],
  },
  {
    slug: 'the-matrix',
    name: 'The Matrix',
    collectionIds: [2344],
    description:
      'Enter The Matrix film series, where Neo and his allies challenge the reality controlling humanity.',
    intro:
      'A question about reality becomes a fight for freedom inside a world built by machines.',
    tvShowIds: [],
  },
];

export function getFranchiseBySlug(slug: string): Franchise | undefined {
  return FRANCHISES.find((franchise) => franchise.slug === slug);
}
