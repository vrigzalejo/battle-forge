import { NextResponse } from "next/server";
import { getWorkNotes, workIds } from "@/lib/notes";

export async function GET(request: Request) {
  const ids = workIds(new URL(request.url).searchParams.get("ids"));
  if (ids.length === 0) return NextResponse.json({ notes: {} });
  const notes = await getWorkNotes(ids);
  return NextResponse.json({ notes });
}
