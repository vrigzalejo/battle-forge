import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/session";

type Params = { params: Promise<{ seed: string }> };

export async function DELETE(_request: Request, { params }: Params) {
  const userId = await requireUserId();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const { seed: raw } = await params;
  const seed = Number(raw);
  if (!Number.isFinite(seed)) {
    return NextResponse.json({ error: "Invalid seed" }, { status: 400 });
  }

  const value = seed >>> 0 || 1;
  const existing = await prisma.savedStory.findUnique({
    where: { userId_seed: { userId, seed: value } },
  });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.savedStory.delete({ where: { id: existing.id } });
  return NextResponse.json({ ok: true });
}
