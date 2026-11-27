export type OriginalStory = {
  title: string;
  mood: string;
  year: number;
  characters: string[];
  places: string[];
  logline: string;
};

const moods = ["drama", "mystery", "romance", "horror", "fantasy", "western", "science fiction"] as const;
const years = [1812, 1890, 1934, 1964, 1998, 2020];
const names = ["Mara", "Elias", "Naomi", "Jonah", "Adele", "Ruth", "Lena", "Owen", "Iris", "Nora", "Felix", "June", "Hugo", "Celia", "Esther", "Theo", "Simon", "Clara", "Miles", "Ada", "Paul", "Helen"];
const adjectives = ["Quiet", "Late", "Narrow", "Second", "Spare", "Low", "Warm", "Slow", "Empty", "Near"];
const nouns = ["Key", "Lamp", "Ticket", "Porch", "Cup", "Bell", "Stair", "Window", "Coat", "Platform"];
const places = [
  "a diner after midnight",
  "a ferry dock",
  "a boarding-house hall",
  "a canyon road",
  "a greenhouse",
  "a station waiting room",
  "a hotel kitchen",
  "a lighthouse stair",
  "a laundromat",
  "a train platform",
];

function next(seed: number): number {
  return (seed * 1664525 + 1013904223) >>> 0;
}

function pick<T>(items: readonly T[], seed: number): [T, number] {
  const value = next(seed);
  return [items[value % items.length], value];
}

export function rollStory(seed: number): OriginalStory {
  let state = seed >>> 0 || 1;
  let mood: string;
  let year: number;
  let a: string;
  let b: string;
  let c: string;
  let place: string;
  let adjective: string;
  let noun: string;
  [mood, state] = pick(moods, state);
  [year, state] = pick(years, state);
  [a, state] = pick(names, state);
  [b, state] = pick(names, state);
  if (a === b) b = names[(names.indexOf(b) + 1) % names.length];
  [c, state] = pick(names, state);
  if (c === a || c === b) c = names[(names.indexOf(c) + 3) % names.length];
  [place, state] = pick(places, state);
  [adjective, state] = pick(adjectives, state);
  [noun, state] = pick(nouns, state);

  const withThird = next(state) % 5 === 0;
  const characters = withThird ? [a, b, c] : [a, b];
  const title = `The ${adjective} ${noun}`;
  const situations = [
    `${a} and ${b} are the last two people at ${place}. One of them has to decide whether to stay.`,
    `${a} finds something ${b} left at ${place} and has until closing to give it back.`,
    `${a} was told to wait at ${place}. ${b} is the person who arrives.`,
    `A small thing goes missing at ${place}. ${a} thinks ${b} knows where it is.`,
  ];
  const logline = situations[next(state) % situations.length];

  return { title, mood, year, characters, places: [place], logline };
}
