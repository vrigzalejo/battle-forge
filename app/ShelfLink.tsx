"use client";

import { useEffect, useState } from "react";
import { loadShelf, SHELF_EVENT } from "@/lib/shelf";

export function ShelfLink() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    const sync = () => setCount(loadShelf().length);
    sync();
    window.addEventListener(SHELF_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(SHELF_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return (
    <a className="shelf-link" href="/shelf">
      My shelf
      {count ? <span>{count}</span> : null}
    </a>
  );
}
