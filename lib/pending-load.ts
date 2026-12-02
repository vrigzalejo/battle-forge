const CHARACTER_KEY = "battle-forge:pending-character";
const MATCHUP_KEY = "battle-forge:pending-matchup";
const DRAFT_KEY = "battle-forge:forge-draft";

export type PendingCharacterLoad = {
  id: string;
  slot: "one" | "two";
};

export type ForgeDraft = {
  name1: string;
  gender1: "female" | "male";
  look1: string;
  power1: string;
  name2: string;
  gender2: "female" | "male";
  look2: string;
  power2: string;
  arena: string;
  style: string;
  duration: string;
  tone: string;
  ending: string;
  filmMinutes: 2 | 5 | 10;
  premise: string;
  bond: string;
  want1: string;
  want2: string;
  turn: string;
  lastLine: string;
};

function filmMinutesOf(value: unknown): 2 | 5 | 10 {
  return value === 5 || value === 10 ? value : 2;
}

function readCharacter(raw: string | null): PendingCharacterLoad | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<PendingCharacterLoad>;
    if (typeof parsed.id !== "string" || !parsed.id) return null;
    return {
      id: parsed.id,
      slot: parsed.slot === "two" ? "two" : "one",
    };
  } catch {
    return null;
  }
}

export function queuePendingCharacterLoad(load: PendingCharacterLoad) {
  try {
    // Never let a stale matchup intent override a character slot load.
    sessionStorage.removeItem(MATCHUP_KEY);
    sessionStorage.setItem(CHARACTER_KEY, JSON.stringify(load));
  } catch {
    // ignore quota / private mode
  }
}

export function peekPendingCharacterLoad(): PendingCharacterLoad | null {
  try {
    return readCharacter(sessionStorage.getItem(CHARACTER_KEY));
  } catch {
    return null;
  }
}

export function clearPendingCharacterLoad() {
  try {
    sessionStorage.removeItem(CHARACTER_KEY);
  } catch {
    // ignore
  }
}

export function queuePendingMatchupLoad(id: string) {
  try {
    sessionStorage.removeItem(CHARACTER_KEY);
    sessionStorage.setItem(MATCHUP_KEY, id);
  } catch {
    // ignore
  }
}

export function peekPendingMatchupLoad(): string | null {
  try {
    return sessionStorage.getItem(MATCHUP_KEY);
  } catch {
    return null;
  }
}

export function clearPendingMatchupLoad() {
  try {
    sessionStorage.removeItem(MATCHUP_KEY);
  } catch {
    // ignore
  }
}

export function saveForgeDraft(draft: ForgeDraft) {
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // ignore
  }
}

export function readForgeDraft(): ForgeDraft | null {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ForgeDraft>;
    if (
      typeof parsed.name1 !== "string" ||
      typeof parsed.look1 !== "string" ||
      typeof parsed.power1 !== "string" ||
      typeof parsed.name2 !== "string" ||
      typeof parsed.look2 !== "string" ||
      typeof parsed.power2 !== "string" ||
      typeof parsed.arena !== "string" ||
      typeof parsed.style !== "string" ||
      typeof parsed.duration !== "string" ||
      typeof parsed.tone !== "string" ||
      typeof parsed.ending !== "string" ||
      (parsed.gender1 !== "female" && parsed.gender1 !== "male") ||
      (parsed.gender2 !== "female" && parsed.gender2 !== "male")
    ) {
      return null;
    }
    return {
      name1: parsed.name1,
      gender1: parsed.gender1,
      look1: parsed.look1,
      power1: parsed.power1,
      name2: parsed.name2,
      gender2: parsed.gender2,
      look2: parsed.look2,
      power2: parsed.power2,
      arena: parsed.arena,
      style: parsed.style,
      duration: parsed.duration,
      tone: parsed.tone,
      ending: parsed.ending,
      filmMinutes: filmMinutesOf(parsed.filmMinutes),
      premise: typeof parsed.premise === "string" ? parsed.premise : "",
      bond: typeof parsed.bond === "string" ? parsed.bond : "",
      want1: typeof parsed.want1 === "string" ? parsed.want1 : "",
      want2: typeof parsed.want2 === "string" ? parsed.want2 : "",
      turn: typeof parsed.turn === "string" ? parsed.turn : "",
      lastLine: typeof parsed.lastLine === "string" ? parsed.lastLine : "",
    };
  } catch {
    return null;
  }
}
