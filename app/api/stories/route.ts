import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/session";
import { rollStory } from "@/lib/stories";

export async function GET() {
  const userId = await requireUserId();
  if (!userId) {
    return NextResponse.json({ error: "Sign in to view saved stories." }, { status: 401 });
  }

  const stories = await prisma.savedStory.findMany({
    where: { userId },
    orderBy: { savedAt: "desc" },
  });

  return NextResponse.json(
    stories.map((story) => ({
      seed: story.seed,
      savedAt: story.savedAt.getTime(),
      title: story.title,
      mood: story.mood,
      logline: story.logline,
    })),
  );
}

export async function POST(request: Request) {
  const userId = await requireUserId();
  if (!userId) {
    return NextResponse.json({ error: "Sign in to save stories." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const seedRaw = typeof body === "object" && body && "seed" in body ? (body as { seed: unknown }).seed : null;
  const seed = typeof seedRaw === "number" ? seedRaw >>> 0 || 1 : null;
  if (!seed) {
    return NextResponse.json({ error: "seed is required" }, { status: 400 });
  }

  const rolled = rollStory(seed);
  const story = await prisma.savedStory.upsert({
    where: { userId_seed: { userId, seed } },
    create: {
      userId,
      seed,
      title: rolled.title,
      mood: rolled.mood,
      logline: rolled.logline,
    },
    update: {
      title: rolled.title,
      mood: rolled.mood,
      logline: rolled.logline,
      savedAt: new Date(),
    },
  });

  return NextResponse.json({
    seed: story.seed,
    savedAt: story.savedAt.getTime(),
    title: story.title,
    mood: story.mood,
    logline: story.logline,
  });
}
