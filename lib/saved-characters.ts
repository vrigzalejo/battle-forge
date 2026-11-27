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

async function parseList(response: Response): Promise<SavedCharacter[]> {
  if (!response.ok) {
    throw new Error(`Saved characters request failed (${response.status})`);
  }
  const data = (await response.json()) as unknown;
  if (!Array.isArray(data)) return [];
  return data.filter((item): item is SavedCharacter => {
    if (!item || typeof item !== "object") return false;
    const row = item as Record<string, unknown>;
    return (
      typeof row.id === "string" &&
      typeof row.name === "string" &&
      typeof row.look === "string" &&
      typeof row.power === "string" &&
      typeof row.savedAt === "number"
    );
  });
}

export async function listSavedCharacters(): Promise<SavedCharacter[]> {
  const response = await fetch("/api/characters");
  if (response.status === 401) return [];
  return parseList(response);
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
