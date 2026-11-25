"use client";

import { useEffect, useState } from "react";
import type { Book } from "@/lib/books";
import { loadShelf, saveShelf, SHELF_EVENT } from "@/lib/shelf";

export function KeepButton({ book }: { book: Book }) {
  const [kept, setKept] = useState(false);

  useEffect(() => {
    const sync = () => setKept(loadShelf().some((item) => item.id === book.id));
    sync();
    window.addEventListener(SHELF_EVENT, sync);
    return () => window.removeEventListener(SHELF_EVENT, sync);
  }, [book.id]);

  function toggle() {
    const shelf = loadShelf();
    const next = kept ? shelf.filter((item) => item.id !== book.id) : [book, ...shelf];
    saveShelf(next);
  }

  return (
    <button type="button" className={kept ? "keep kept" : "keep"} onClick={toggle} aria-pressed={kept}>
      {kept ? "On your shelf" : "Keep"}
    </button>
  );
}
