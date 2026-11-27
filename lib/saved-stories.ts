import { rollStory, type OriginalStory } from "./stories";

const CURRENT_KEY = "kindling.currentSeed";
const LEGACY_SAVED_KEY = "kindling.savedSeeds";

export type SavedStory = {
  seed: number;
  savedAt: number;
  title: string;
  mood: string;
  logline: string;
};

async function parseList(response: Response): Promise<SavedStory[]> {
  if (!response.ok) {
    throw new Error(`Saved stories request failed (${response.status})`);
  }
  const data = (await response.json()) as unknown;
  if (!Array.isArray(data)) return [];
  return data.filter((item): item is SavedStory => {
    if (!item || typeof item !== "object") return false;
    const row = item as Record<string, unknown>;
    return (
      typeof row.seed === "number" &&
      typeof row.savedAt === "number" &&
      typeof row.title === "string" &&
      typeof row.mood === "string" &&
      typeof row.logline === "string"
    );
  });
}

function readLegacySeeds(): number[] {
  try {
    const raw = localStorage.getItem(LEGACY_SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((value): value is number => typeof value === "number" && Number.isFinite(value)))];
  } catch {
    return [];
  }
}

export function readCurrentSeed(): number | null {
  try {
    const raw = localStorage.getItem(CURRENT_KEY);
    if (!raw) return null;
    const seed = Number(raw);
    return Number.isFinite(seed) ? seed >>> 0 || 1 : null;
  } catch {
    return null;
  }
}

export function writeCurrentSeed(seed: number) {
  localStorage.setItem(CURRENT_KEY, String(seed >>> 0 || 1));
}

export async function listSavedStories(): Promise<SavedStory[]> {
  const response = await fetch("/api/stories");
  if (response.status === 401) return [];
  return parseList(response);
}

export async function isStorySaved(seed: number): Promise<boolean> {
  const stories = await listSavedStories();
  return stories.some((story) => story.seed === (seed >>> 0 || 1));
}

export async function saveStory(seed: number): Promise<SavedStory> {
  const value = seed >>> 0 || 1;
  writeCurrentSeed(value);
  const response = await fetch("/api/stories", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ seed: value }),
  });
  if (response.status === 401) {
    throw new Error("Sign in to save stories.");
  }
  if (!response.ok) {
    throw new Error(`Could not save story (${response.status})`);
  }
  return (await response.json()) as SavedStory;
}

export async function removeStory(seed: number) {
  const value = seed >>> 0 || 1;
  const response = await fetch(`/api/stories/${value}`, { method: "DELETE" });
  if (!response.ok && response.status !== 404) {
    throw new Error(`Could not remove story (${response.status})`);
  }
}

/** One-time move of browser-local saves into Postgres. */
export async function migrateLegacySavedStories(): Promise<SavedStory[]> {
  const legacy = readLegacySeeds();
  if (legacy.length === 0) {
    return listSavedStories();
  }

  for (const seed of legacy) {
    await saveStory(seed);
  }
  localStorage.removeItem(LEGACY_SAVED_KEY);
  return listSavedStories();
}

export function storyFromSeed(seed: number): OriginalStory {
  return rollStory(seed >>> 0 || 1);
}
