import { DEFAULT_PAGE_SIZE, type PageResult } from "@/lib/pagination";

export type SavedMatchup = {
  id: string;
  name1: string;
  look1: string;
  power1: string;
  name2: string;
  look2: string;
  power2: string;
  arena: string;
  style: string;
  duration: string;
  tone: string;
  ending: string;
  savedAt: number;
};

export type MatchupInput = {
  name1: string;
  look1: string;
  power1: string;
  name2: string;
  look2: string;
  power2: string;
  arena: string;
  style: string;
  duration: string;
  tone: string;
  ending: string;
};

function isMatchup(item: unknown): item is SavedMatchup {
  if (!item || typeof item !== "object") return false;
  const row = item as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    typeof row.name1 === "string" &&
    typeof row.look1 === "string" &&
    typeof row.power1 === "string" &&
    typeof row.name2 === "string" &&
    typeof row.look2 === "string" &&
    typeof row.power2 === "string" &&
    typeof row.arena === "string" &&
    typeof row.style === "string" &&
    typeof row.duration === "string" &&
    typeof row.tone === "string" &&
    typeof row.ending === "string" &&
    typeof row.savedAt === "number"
  );
}

function parsePage(data: unknown, page: number, pageSize: number): PageResult<SavedMatchup> {
  if (!data || typeof data !== "object") {
    return { items: [], total: 0, page, pageSize, totalPages: 1 };
  }
  const row = data as Record<string, unknown>;
  const items = Array.isArray(row.items) ? row.items.filter(isMatchup) : [];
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

export async function listSavedMatchups(
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
  query = "",
): Promise<PageResult<SavedMatchup>> {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });
  const q = query.trim();
  if (q) params.set("q", q);
  const response = await fetch(`/api/matchups?${params}`);
  if (response.status === 401) {
    return { items: [], total: 0, page, pageSize, totalPages: 1 };
  }
  if (!response.ok) {
    throw new Error(`Saved matchups request failed (${response.status})`);
  }
  return parsePage(await response.json(), page, pageSize);
}

export async function getSavedMatchup(id: string): Promise<SavedMatchup | null> {
  const response = await fetch(`/api/matchups/${id}`);
  if (response.status === 401 || response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Saved matchup request failed (${response.status})`);
  }
  const data = (await response.json()) as unknown;
  return isMatchup(data) ? data : null;
}

export async function saveMatchup(input: MatchupInput): Promise<SavedMatchup> {
  const response = await fetch("/api/matchups", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (response.status === 401) {
    throw new Error("Sign in to save matchups.");
  }
  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(data?.error ?? `Could not save matchup (${response.status})`);
  }
  return (await response.json()) as SavedMatchup;
}

export async function removeMatchup(id: string) {
  const response = await fetch(`/api/matchups/${id}`, { method: "DELETE" });
  if (!response.ok && response.status !== 404) {
    throw new Error(`Could not remove matchup (${response.status})`);
  }
}
