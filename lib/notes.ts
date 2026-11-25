import { pickCharacters } from "./books";

export type WorkNote = {
  summary: string | null;
  characters: string[];
  places: string[];
};

const WORK_ID = /^\/works\/OL\d+W$/;

type WorkRecord = {
  description?: string | { value?: string };
  subject_people?: string[];
  subject_places?: string[];
};

const broadPlaces = new Set([
  "england",
  "great britain",
  "united kingdom",
  "united states",
  "america",
  "uk",
  "usa",
  "world",
  "europe",
  "france",
  "china",
  "ying guo",
]);

export function pickPlaces(raw: string[] | undefined): string[] {
  const seen = new Set<string>();
  const places: string[] = [];
  for (const name of raw ?? []) {
    const trimmed = name.replace(/\s+/g, " ").trim();
    const key = trimmed.toLowerCase();
    const letters = [...trimmed].filter((char) => /\p{L}/u.test(char));
    const ascii = letters.filter((char) => /[A-Za-z]/.test(char)).length;
    if (!trimmed || trimmed.length > 40 || broadPlaces.has(key) || seen.has(key)) continue;
    if (letters.length > 0 && ascii / letters.length < 0.9) continue;
    seen.add(key);
    places.push(trimmed);
    if (places.length === 8) break;
  }
  return places;
}

export function workIds(value: string | null): string[] {
  const ids = (value ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter((id) => WORK_ID.test(id));
  return [...new Set(ids)].slice(0, 24);
}

export function summaryText(value: unknown): string | null {
  const raw =
    typeof value === "string"
      ? value
      : value && typeof value === "object" && "value" in value && typeof value.value === "string"
        ? value.value
        : "";
  const text = raw
    .replace(/<[^>]+>/g, " ")
    .replace(/\[[^\]]{0,40}\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length < 40) return null;
  if (text.length <= 520) return text;
  const cut = text.slice(0, 520);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return (end > 220 ? cut.slice(0, end + 1) : `${cut.trimEnd()}…`).trim();
}

async function readWork(id: string): Promise<WorkNote> {
  try {
    const response = await fetch(`https://openlibrary.org${id}.json`, {
      headers: {
        Accept: "application/json",
        "User-Agent": "OpenLibraryScripts/0.1 (local open-library catalog)",
      },
      signal: AbortSignal.timeout(12000),
      next: { revalidate: 86400 },
    });
    if (!response.ok) return { summary: null, characters: [], places: [] };
    const work = (await response.json()) as WorkRecord;
    return {
      summary: summaryText(work.description),
      characters: pickCharacters(work.subject_people),
      places: pickPlaces(work.subject_places),
    };
  } catch {
    return { summary: null, characters: [], places: [] };
  }
}

export async function getWorkNotes(ids: string[]): Promise<Record<string, WorkNote>> {
  const notes: Record<string, WorkNote> = {};
  let cursor = 0;

  async function worker() {
    while (cursor < ids.length) {
      const index = cursor;
      cursor += 1;
      notes[ids[index]] = await readWork(ids[index]);
    }
  }

  await Promise.all(Array.from({ length: Math.min(6, ids.length) }, () => worker()));
  return notes;
}
