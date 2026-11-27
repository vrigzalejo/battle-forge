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

async function parseList(response: Response): Promise<SavedMatchup[]> {
  if (!response.ok) {
    throw new Error(`Saved matchups request failed (${response.status})`);
  }
  const data = (await response.json()) as unknown;
  if (!Array.isArray(data)) return [];
  return data.filter(isMatchup);
}

export async function listSavedMatchups(): Promise<SavedMatchup[]> {
  const response = await fetch("/api/matchups");
  if (response.status === 401) return [];
  return parseList(response);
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
