import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { pageResult, parsePagination, parseSearch } from "@/lib/pagination";
import { requireUserId } from "@/lib/session";

function readMatchup(body: unknown) {
  const data = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const text = (key: string) => (typeof data[key] === "string" ? data[key].trim() : "");
  return {
    name1: text("name1"),
    look1: text("look1"),
    power1: text("power1"),
    name2: text("name2"),
    look2: text("look2"),
    power2: text("power2"),
    arena: text("arena"),
    style: text("style"),
    duration: text("duration"),
    tone: text("tone"),
    ending: text("ending"),
  };
}

function serialize(matchup: {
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
  savedAt: Date;
}) {
  return {
    id: matchup.id,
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
  };
}

export async function GET(request: Request) {
  const userId = await requireUserId();
  if (!userId) {
    return NextResponse.json({ error: "Sign in to view saved matchups." }, { status: 401 });
  }

  const url = new URL(request.url);
  const { page, pageSize, skip } = parsePagination(url);
  const q = parseSearch(url);
  const where = {
    userId,
    ...(q
      ? {
          OR: [
            { name1: { contains: q, mode: "insensitive" as const } },
            { name2: { contains: q, mode: "insensitive" as const } },
            { arena: { contains: q, mode: "insensitive" as const } },
            { style: { contains: q, mode: "insensitive" as const } },
            { tone: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };
  const [total, matchups] = await Promise.all([
    prisma.savedMatchup.count({ where }),
    prisma.savedMatchup.findMany({
      where,
      orderBy: { savedAt: "desc" },
      skip,
      take: pageSize,
    }),
  ]);

  return NextResponse.json(pageResult(matchups.map(serialize), total, page, pageSize));
}

export async function POST(request: Request) {
  const userId = await requireUserId();
  if (!userId) {
    return NextResponse.json({ error: "Sign in to save matchups." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const input = readMatchup(body);
  if (!input.name1 || !input.name2) {
    return NextResponse.json({ error: "Enter both fighter names." }, { status: 400 });
  }
  if (!input.look1 || !input.look2) {
    return NextResponse.json({ error: "Enter a look for both fighters." }, { status: 400 });
  }
  if (!input.power1 || !input.power2) {
    return NextResponse.json({ error: "Enter a signature ability for both fighters." }, { status: 400 });
  }
  if (!input.arena) {
    return NextResponse.json({ error: "Enter a battlefield." }, { status: 400 });
  }
  if (!input.style || !input.duration || !input.tone || !input.ending) {
    return NextResponse.json({ error: "Pick style, length, mood, and ending." }, { status: 400 });
  }

  const existing = await prisma.savedMatchup.findFirst({
    where: {
      userId,
      name1: { equals: input.name1, mode: "insensitive" },
      name2: { equals: input.name2, mode: "insensitive" },
    },
  });

  const matchup = existing
    ? await prisma.savedMatchup.update({
        where: { id: existing.id },
        data: { ...input, savedAt: new Date() },
      })
    : await prisma.savedMatchup.create({
        data: { userId, ...input },
      });

  return NextResponse.json(serialize(matchup), { status: existing ? 200 : 201 });
}
