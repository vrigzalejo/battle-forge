import { DEFAULT_PAGE_SIZE, type PageResult } from "@/lib/pagination";

export type SavedCharacter = {
  id: string;
  name: string;
  look: string;
  power: string;
  savedAt: number;
};

export type CharacterInput = {
  name: string;
  look: string;
  power: string;
};

function isCharacter(item: unknown): item is SavedCharacter {
  if (!item || typeof item !== "object") return false;
  const row = item as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    typeof row.name === "string" &&
    typeof row.look === "string" &&
    typeof row.power === "string" &&
    typeof row.savedAt === "number"
  );
}

function parsePage(data: unknown, page: number, pageSize: number): PageResult<SavedCharacter> {
  if (!data || typeof data !== "object") {
    return { items: [], total: 0, page, pageSize, totalPages: 1 };
  }
  const row = data as Record<string, unknown>;
  const items = Array.isArray(row.items) ? row.items.filter(isCharacter) : [];
  const total = typeof row.total === "number" ? row.total : items.length;
  const totalPages = typeof row.totalPages === "number" ? row.totalPages : Math.max(1, Math.ceil(total / pageSize));
  return {
    items,
    total,
    page: typeof row.page === "number" ? row.page : page,
    pageSize: typeof row.pageSize === "number" ? row.pageSize : pageSize,
    totalPages,
  };
}

export async function listSavedCharacters(
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
  query = "",
): Promise<PageResult<SavedCharacter>> {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });
  const q = query.trim();
  if (q) params.set("q", q);
  const response = await fetch(`/api/characters?${params}`);
  if (response.status === 401) {
    return { items: [], total: 0, page, pageSize, totalPages: 1 };
  }
  if (!response.ok) {
    throw new Error(`Saved characters request failed (${response.status})`);
  }
  return parsePage(await response.json(), page, pageSize);
}

export async function getSavedCharacter(id: string): Promise<SavedCharacter | null> {
  const response = await fetch(`/api/characters/${id}`);
  if (response.status === 401 || response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Saved character request failed (${response.status})`);
  }
  const data = (await response.json()) as unknown;
  return isCharacter(data) ? data : null;
}

export async function saveCharacter(input: CharacterInput): Promise<SavedCharacter> {
  const response = await fetch("/api/characters", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (response.status === 401) {
    throw new Error("Sign in to save characters.");
  }
  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(data?.error ?? `Could not save character (${response.status})`);
  }
  return (await response.json()) as SavedCharacter;
}

export async function removeCharacter(id: string) {
  const response = await fetch(`/api/characters/${id}`, { method: "DELETE" });
  if (!response.ok && response.status !== 404) {
    throw new Error(`Could not remove character (${response.status})`);
  }
}
