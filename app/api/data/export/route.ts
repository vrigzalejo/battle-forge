import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { BACKUP_FORMAT, BACKUP_VERSION } from "@/lib/data-transfer";
import { requireUserId } from "@/lib/session";

export async function GET() {
  const userId = await requireUserId();
  if (!userId) {
    return NextResponse.json({ error: "Sign in to export your data." }, { status: 401 });
  }

  const [characters, matchups, stories] = await Promise.all([
    prisma.savedCharacter.findMany({
      where: { userId },
      orderBy: { savedAt: "desc" },
    }),
    prisma.savedMatchup.findMany({
      where: { userId },
      orderBy: { savedAt: "desc" },
    }),
    prisma.savedStory.findMany({
      where: { userId },
      orderBy: { savedAt: "desc" },
    }),
  ]);

  const backup = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    characters: characters.map((character) => ({
      name: character.name,
      look: character.look,
      power: character.power,
      savedAt: character.savedAt.getTime(),
    })),
    matchups: matchups.map((matchup) => ({
      name1: matchup.name1,
      look1: matchup.look1,
      power1: matchup.power1,
      name2: matchup.name2,
      look2: matchup.look2,
      power2: matchup.power2,
      arena: matchup.arena,
      style: matchup.style,
      duration: matchup.duration,
      tone: matchup.tone,
      ending: matchup.ending,
      savedAt: matchup.savedAt.getTime(),
    })),
    stories: stories.map((story) => ({
      seed: story.seed,
      title: story.title,
      mood: story.mood,
      logline: story.logline,
      savedAt: story.savedAt.getTime(),
    })),
  };

  return NextResponse.json(backup, {
    headers: {
      "Content-Disposition": `attachment; filename="battle-forge-backup.json"`,
    },
  });
}
