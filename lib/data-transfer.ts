export const BACKUP_FORMAT = "battle-forge-backup" as const;
export const BACKUP_VERSION = 1;
export const MAX_IMPORT_ITEMS = 500;

export type BackupCharacter = {
  name: string;
  look: string;
  power: string;
  savedAt?: number;
};

export type BackupMatchup = {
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
  savedAt?: number;
};

export type BackupStory = {
  seed: number;
  title: string;
  mood: string;
  logline: string;
  savedAt?: number;
};

export type BattleForgeBackup = {
  format: typeof BACKUP_FORMAT;
  version: number;
  exportedAt: string;
  characters: BackupCharacter[];
  matchups: BackupMatchup[];
  stories: BackupStory[];
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function text(row: Record<string, unknown>, key: string) {
  return typeof row[key] === "string" ? row[key].trim() : "";
}

function optionalTime(row: Record<string, unknown>) {
  return typeof row.savedAt === "number" && Number.isFinite(row.savedAt) ? row.savedAt : undefined;
}

export function parseBackupCharacter(item: unknown): BackupCharacter | null {
  const row = asRecord(item);
  if (!row) return null;
  const name = text(row, "name");
  const look = text(row, "look");
  const power = text(row, "power");
  if (!name || !look || !power) return null;
  return { name, look, power, savedAt: optionalTime(row) };
}

export function parseBackupMatchup(item: unknown): BackupMatchup | null {
  const row = asRecord(item);
  if (!row) return null;
  const matchup = {
    name1: text(row, "name1"),
    look1: text(row, "look1"),
    power1: text(row, "power1"),
    name2: text(row, "name2"),
    look2: text(row, "look2"),
    power2: text(row, "power2"),
    arena: text(row, "arena"),
    style: text(row, "style"),
    duration: text(row, "duration"),
    tone: text(row, "tone"),
    ending: text(row, "ending"),
    savedAt: optionalTime(row),
  };
  if (
    !matchup.name1 ||
    !matchup.look1 ||
    !matchup.power1 ||
    !matchup.name2 ||
    !matchup.look2 ||
    !matchup.power2 ||
    !matchup.arena ||
    !matchup.style ||
    !matchup.duration ||
    !matchup.tone ||
    !matchup.ending
  ) {
    return null;
  }
  return matchup;
}

export function parseBackupStory(item: unknown): BackupStory | null {
  const row = asRecord(item);
  if (!row) return null;
  const seed = typeof row.seed === "number" ? row.seed >>> 0 : 0;
  const title = text(row, "title");
  const mood = text(row, "mood");
  const logline = text(row, "logline");
  if (!seed || !title || !mood || !logline) return null;
  return { seed, title, mood, logline, savedAt: optionalTime(row) };
}

export function parseBattleForgeBackup(data: unknown): BattleForgeBackup | { error: string } {
  const row = asRecord(data);
  if (!row) return { error: "Backup file must be a JSON object." };
  if (row.format !== BACKUP_FORMAT) {
    return { error: "Not a Battle Forge backup file." };
  }
  const version = typeof row.version === "number" ? row.version : 0;
  if (version < 1 || version > BACKUP_VERSION) {
    return { error: `Unsupported backup version (${version}).` };
  }

  const characters = Array.isArray(row.characters)
    ? row.characters.map(parseBackupCharacter).filter((item): item is BackupCharacter => Boolean(item))
    : [];
  const matchups = Array.isArray(row.matchups)
    ? row.matchups.map(parseBackupMatchup).filter((item): item is BackupMatchup => Boolean(item))
    : [];
  const stories = Array.isArray(row.stories)
    ? row.stories.map(parseBackupStory).filter((item): item is BackupStory => Boolean(item))
    : [];

  if (characters.length > MAX_IMPORT_ITEMS || matchups.length > MAX_IMPORT_ITEMS || stories.length > MAX_IMPORT_ITEMS) {
    return { error: `Backup is too large (max ${MAX_IMPORT_ITEMS} items per type).` };
  }

  return {
    format: BACKUP_FORMAT,
    version,
    exportedAt: typeof row.exportedAt === "string" ? row.exportedAt : new Date().toISOString(),
    characters,
    matchups,
    stories,
  };
}
