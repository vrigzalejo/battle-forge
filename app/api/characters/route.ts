import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { pageResult, parsePagination, parseSearch } from "@/lib/pagination";
import { requireUserId } from "@/lib/session";

function readCharacter(body: unknown) {
  const data = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const look = typeof data.look === "string" ? data.look.trim() : "";
  const power = typeof data.power === "string" ? data.power.trim() : "";
  return { name, look, power };
}

export async function GET(request: Request) {
  const userId = await requireUserId();
  if (!userId) {
    return NextResponse.json({ error: "Sign in to view saved characters." }, { status: 401 });
  }

  const url = new URL(request.url);
  const { page, pageSize, skip } = parsePagination(url);
  const q = parseSearch(url);
  const where = {
    userId,
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { look: { contains: q, mode: "insensitive" as const } },
            { power: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };
  const [total, characters] = await Promise.all([
    prisma.savedCharacter.count({ where }),
    prisma.savedCharacter.findMany({
      where,
      orderBy: { savedAt: "desc" },
      skip,
      take: pageSize,
    }),
  ]);

  return NextResponse.json(
    pageResult(
      characters.map((character) => ({
        id: character.id,
        name: character.name,
        look: character.look,
        power: character.power,
        savedAt: character.savedAt.getTime(),
      })),
      total,
      page,
      pageSize,
    ),
  );
}

export async function POST(request: Request) {
  const userId = await requireUserId();
  if (!userId) {
    return NextResponse.json({ error: "Sign in to save characters." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { name, look, power } = readCharacter(body);
  if (!name) {
    return NextResponse.json({ error: "Enter a character name." }, { status: 400 });
  }
  if (!look) {
    return NextResponse.json({ error: "Enter a look and silhouette." }, { status: 400 });
  }
  if (!power) {
    return NextResponse.json({ error: "Enter a signature ability." }, { status: 400 });
  }

  const existing = await prisma.savedCharacter.findFirst({
    where: { userId, name: { equals: name, mode: "insensitive" } },
  });

  const character = existing
    ? await prisma.savedCharacter.update({
        where: { id: existing.id },
        data: { name, look, power, savedAt: new Date() },
      })
    : await prisma.savedCharacter.create({
        data: { userId, name, look, power },
      });

  return NextResponse.json(
    {
      id: character.id,
      name: character.name,
      look: character.look,
      power: character.power,
      savedAt: character.savedAt.getTime(),
    },
    { status: existing ? 200 : 201 },
  );
}
