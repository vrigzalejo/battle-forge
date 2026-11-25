"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { WorkNote } from "@/lib/notes";

const NotesContext = createContext<Record<string, WorkNote | null | undefined>>({});

export function SummaryProvider({ ids, children }: { ids: string[]; children: React.ReactNode }) {
  const [notes, setNotes] = useState<Record<string, WorkNote | null | undefined>>({});
  const key = ids.join("|");

  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    const params = new URLSearchParams({ ids: key.split("|").join(",") });
    fetch(`/api/summaries?${params}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("summary request failed");
        return response.json() as Promise<{ notes?: Record<string, WorkNote> }>;
      })
      .then((data) => {
        const incoming = data.notes ?? {};
        const filled = Object.fromEntries(key.split("|").map((id) => [id, incoming[id] ?? null]));
        setNotes(filled);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        const empty = Object.fromEntries(key.split("|").map((id) => [id, null]));
        setNotes(empty);
      });
    return () => controller.abort();
  }, [key]);

  return <NotesContext.Provider value={notes}>{children}</NotesContext.Provider>;
}

export function useWorkNote(id: string): WorkNote | null | undefined {
  return useContext(NotesContext)[id];
}
