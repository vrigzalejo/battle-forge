"use client";

import { useEffect, useState } from "react";
import { BookCard } from "../BookCard";
import { SummaryProvider } from "../SummaryProvider";
import type { Book } from "@/lib/books";
import { loadShelf, SHELF_EVENT } from "@/lib/shelf";

export function ShelfBoard() {
  const [books, setBooks] = useState<Book[] | null>(null);

  useEffect(() => {
    const sync = () => setBooks(loadShelf());
    sync();
    window.addEventListener(SHELF_EVENT, sync);
    return () => window.removeEventListener(SHELF_EVENT, sync);
  }, []);

  if (books === null) return <p className="status">Opening your shelf…</p>;

  if (books.length === 0) {
    return (
      <p className="status">
        Your shelf is empty. <a href="/">Keep a book</a> from one of the collections.
      </p>
    );
  }

  return (
    <section className="results">
      <p className="count">
        {books.length} {books.length === 1 ? "book" : "books"} kept
      </p>
      <SummaryProvider ids={books.map((book) => book.id)}>
        <div className="grid">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </SummaryProvider>
    </section>
  );
}
