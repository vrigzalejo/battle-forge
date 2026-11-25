export type Collection = {
  id: string;
  name: string;
  line: string;
  subject?: string;
};

export const collections: Collection[] = [
  {
    id: "pocket",
    name: "The imprint",
    line: "The whole Pocket Books shelf, best-known titles first.",
  },
  {
    id: "mystery",
    name: "Mystery",
    line: "Crimes and whodunits that had a Pocket Books edition.",
    subject: "mystery",
  },
  {
    id: "romance",
    name: "Romance",
    line: "Love stories printed small enough to pass along.",
    subject: "romance",
  },
  {
    id: "scifi",
    name: "Science fiction",
    line: "Futures that showed up as a mass-market paperback.",
    subject: "science fiction",
  },
  {
    id: "horror",
    name: "Horror",
    line: "Night reading from the Pocket Books list.",
    subject: "horror",
  },
  {
    id: "fantasy",
    name: "Fantasy",
    line: "Other worlds that fit in a coat pocket.",
    subject: "fantasy",
  },
  {
    id: "western",
    name: "Westerns",
    line: "The range paperbacks the imprint was known for.",
    subject: "western",
  },
];

export type Book = {
  id: string;
  title: string;
  authors: string[];
  year: number | null;
  coverId: number | null;
  url: string;
  characters: string[];
  highlight: string | null;
};

export type BookPage = {
  collection: Collection;
  query: string;
  page: number;
  pageCount: number;
  total: number;
  books: Book[];
  error?: string;
};

const PAGE_SIZE = 24;

const tones = ["#8f2d2a", "#1f3d4d", "#3e4a28", "#7a4b1e", "#3c2a4a", "#1e3f38"];

type RawDoc = {
  key?: string;
  title?: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  person?: string[];
  first_sentence?: string[];
};

export function getCollection(id: string | undefined): Collection {
  return collections.find((collection) => collection.id === id) ?? collections[0];
}

export function collectionHref(id: string, query = "", page = 1): string {
  const params = new URLSearchParams();
  if (id !== "pocket") params.set("collection", id);
  if (query) params.set("q", query);
  if (page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `/?${search}` : "/";
}

export function toneFor(id: string): string {
  let index = 0;
  for (const char of id) index = (index + char.charCodeAt(0)) % tones.length;
  return tones[index];
}

export function authorLine(book: Book): string {
  if (book.authors.length === 0) return "Unknown author";
  if (book.authors.length === 1) return book.authors[0];
  if (book.authors.length === 2) return `${book.authors[0]} and ${book.authors[1]}`;
  return `${book.authors[0]}, ${book.authors[1]}, and others`;
}

function isMostlyEnglish(text: string): boolean {
  const letters = [...text].filter((char) => /\p{L}/u.test(char));
  if (letters.length === 0) return false;
  const ascii = letters.filter((char) => /[A-Za-z]/.test(char)).length;
  return ascii / letters.length >= 0.9;
}

function isMostlyLatin(title: string): boolean {
  const letters = [...title].filter((char) => /\p{L}/u.test(char));
  if (letters.length === 0) return true;
  const latin = letters.filter((char) => /\p{Script=Latin}/u.test(char)).length;
  return latin / letters.length >= 0.7;
}

function uniqueAuthors(names: string[]): string[] {
  const seen = new Set<string>();
  const authors: string[] = [];
  for (const name of names) {
    const trimmed = name.trim();
    const key = trimmed.toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    authors.push(trimmed);
    if (authors.length === 3) break;
  }
  return authors;
}

export function pickCharacters(people: string[] | undefined, limit = 8): string[] {
  const seen = new Set<string>();
  const characters: string[] = [];
  for (const name of people ?? []) {
    const trimmed = name.replace(/\s+/g, " ").trim();
    const key = trimmed.toLowerCase();
    if (!trimmed || trimmed.length > 48 || !isMostlyLatin(trimmed) || seen.has(key)) continue;
    if (/\d/.test(trimmed)) continue;
    seen.add(key);
    characters.push(trimmed);
    if (characters.length === limit) break;
  }
  return characters;
}

export function pickHighlight(sentences: string[] | undefined): string | null {
  const candidates = (sentences ?? [])
    .map((sentence) => sentence.replace(/\s+/g, " ").trim())
    .filter((sentence) => isMostlyEnglish(sentence) && sentence.length >= 30 && sentence.length <= 220 && !/was born/i.test(sentence));
  if (candidates.length === 0) return null;

  const bestByLine = new Map<string, { text: string; score: number }>();
  for (const text of candidates) {
    const key = text.toLowerCase().replace(/[^a-z0-9]+/g, "");
    const letters = [...text].filter((char) => /[A-Za-z]/.test(char));
    const upper = letters.filter((char) => char === char.toUpperCase() && char !== char.toLowerCase()).length;
    const ratio = letters.length ? upper / letters.length : 1;
    const score = Math.abs(ratio - 0.06) * 50 + (/^[A-Z]{2}/.test(text) ? 12 : 0);
    const current = bestByLine.get(key);
    if (!current || score < current.score) bestByLine.set(key, { text, score });
  }

  return [...bestByLine.values()].sort((a, b) => a.score - b.score)[0]?.text ?? null;
}

function normalize(doc: RawDoc): Book | null {
  if (!doc.key || !doc.title) return null;
  return {
    id: doc.key,
    title: doc.title,
    authors: uniqueAuthors(doc.author_name ?? []),
    year: typeof doc.first_publish_year === "number" ? doc.first_publish_year : null,
    coverId: typeof doc.cover_i === "number" ? doc.cover_i : null,
    url: `https://openlibrary.org${doc.key}`,
    characters: pickCharacters(doc.person),
    highlight: pickHighlight(doc.first_sentence),
  };
}

export async function getBooks(input: {
  collection?: string;
  q?: string;
  page?: string;
}): Promise<BookPage> {
  const collection = getCollection(input.collection);
  const query = (input.q ?? "").trim().slice(0, 80);
  const requested = Number.parseInt(input.page ?? "1", 10);
  const page = Number.isFinite(requested) ? Math.min(80, Math.max(1, requested)) : 1;

  const params = new URLSearchParams({
    publisher: "Pocket Books",
    language: "eng",
    limit: String(PAGE_SIZE),
    offset: String((page - 1) * PAGE_SIZE),
    fields: "key,title,author_name,first_publish_year,cover_i,person,first_sentence",
  });
  if (collection.subject) params.set("subject", collection.subject);
  if (query) params.set("q", query);
  else params.set("sort", "rating");

  try {
    const response = await fetch(`https://openlibrary.org/search.json?${params}`, {
      headers: {
        Accept: "application/json",
        "User-Agent": "OpenLibraryScripts/0.1 (local open-library catalog)",
      },
      signal: AbortSignal.timeout(20000),
      next: { revalidate: 1800 },
    });
    if (!response.ok) throw new Error(`Open Library returned ${response.status}`);

    const data = (await response.json()) as { numFound?: number; docs?: RawDoc[] };
    const books = (data.docs ?? [])
      .map(normalize)
      .filter((book): book is Book => book !== null && isMostlyLatin(book.title));
    const total = typeof data.numFound === "number" ? data.numFound : books.length;

    return {
      collection,
      query,
      page,
      pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
      total,
      books,
    };
  } catch {
    return {
      collection,
      query,
      page,
      pageCount: 1,
      total: 0,
      books: [],
      error: "Open Library didn’t answer. Try this collection again in a moment.",
    };
  }
}
