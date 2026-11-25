import type { Book } from "./books";

const KEY = "pocket-shelf";
export const SHELF_EVENT = "pocket-shelf";

function isBook(value: unknown): value is Book {
  if (!value || typeof value !== "object") return false;
  const book = value as Book;
  return typeof book.id === "string" && typeof book.title === "string" && Array.isArray(book.authors);
}

export function loadShelf(): Book[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(KEY) || "[]") as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isBook);
  } catch {
    return [];
  }
}

export function saveShelf(books: Book[]) {
  window.localStorage.setItem(KEY, JSON.stringify(books));
  window.dispatchEvent(new Event(SHELF_EVENT));
}
