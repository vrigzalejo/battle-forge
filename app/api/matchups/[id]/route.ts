import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/session";

type Params = { params: Promise<{ id: string }> };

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

export async function GET(_request: Request, { params }: Params) {
  const userId = await requireUserId();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const { id } = await params;
  if (!id) {
    return NextResponse.json({ error: "Missing matchup id." }, { status: 400 });
  }

  const matchup = await prisma.savedMatchup.findFirst({
    where: { id, userId },
  });
  if (!matchup) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(serialize(matchup));
}

export async function DELETE(_request: Request, { params }: Params) {
  const userId = await requireUserId();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const { id } = await params;
  if (!id) {
    return NextResponse.json({ error: "Missing matchup id." }, { status: 400 });
  }

  const existing = await prisma.savedMatchup.findFirst({
    where: { id, userId },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.savedMatchup.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
