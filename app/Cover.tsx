"use client";

import { useState } from "react";
import { toneFor, type Book } from "@/lib/books";

export function Cover({ book }: { book: Book }) {
  const [failed, setFailed] = useState(false);
  const showImage = book.coverId !== null && !failed;

  return (
    <div className="cover" style={{ background: toneFor(book.id) }}>
      {showImage ? (
        <img
          src={`https://covers.openlibrary.org/b/id/${book.coverId}-L.jpg`}
          alt=""
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="cover-title">{book.title}</span>
      )}
    </div>
  );
}
