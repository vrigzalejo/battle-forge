import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { parseBattleForgeBackup } from "@/lib/data-transfer";
import { requireUserId } from "@/lib/session";

export async function POST(request: Request) {
  const userId = await requireUserId();
  if (!userId) {
    return NextResponse.json({ error: "Sign in to import your data." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = parseBattleForgeBackup(body);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  let charactersUpserted = 0;
  let matchupsUpserted = 0;
  let storiesUpserted = 0;

  for (const character of parsed.characters) {
    const savedAt = character.savedAt ? new Date(character.savedAt) : new Date();
    const existing = await prisma.savedCharacter.findFirst({
      where: { userId, name: { equals: character.name, mode: "insensitive" } },
    });
    if (existing) {
      await prisma.savedCharacter.update({
        where: { id: existing.id },
        data: {
          name: character.name,
          look: character.look,
          power: character.power,
          savedAt,
        },
      });
    } else {
      await prisma.savedCharacter.create({
        data: {
          userId,
          name: character.name,
          look: character.look,
          power: character.power,
          savedAt,
        },
      });
    }
    charactersUpserted += 1;
  }

  for (const matchup of parsed.matchups) {
    const savedAt = matchup.savedAt ? new Date(matchup.savedAt) : new Date();
    const existing = await prisma.savedMatchup.findFirst({
      where: {
        userId,
        name1: { equals: matchup.name1, mode: "insensitive" },
        name2: { equals: matchup.name2, mode: "insensitive" },
      },
    });
    const data = {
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
      savedAt,
    };
    if (existing) {
      await prisma.savedMatchup.update({ where: { id: existing.id }, data });
    } else {
      await prisma.savedMatchup.create({ data: { userId, ...data } });
    }
    matchupsUpserted += 1;
  }

  for (const story of parsed.stories) {
    const savedAt = story.savedAt ? new Date(story.savedAt) : new Date();
    await prisma.savedStory.upsert({
      where: { userId_seed: { userId, seed: story.seed } },
      create: {
        userId,
        seed: story.seed,
        title: story.title,
        mood: story.mood,
        logline: story.logline,
        savedAt,
      },
      update: {
        title: story.title,
        mood: story.mood,
        logline: story.logline,
        savedAt,
      },
    });
    storiesUpserted += 1;
  }

  return NextResponse.json({
    ok: true,
    imported: {
      characters: charactersUpserted,
      matchups: matchupsUpserted,
      stories: storiesUpserted,
    },
  });
}
