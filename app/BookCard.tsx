"use client";

import { authorLine, type Book } from "@/lib/books";
import { Cover } from "./Cover";
import { DramaKit } from "./DramaKit";
import { KeepButton } from "./KeepButton";
import { useWorkNote } from "./SummaryProvider";

export function BookCard({ book, mood = "drama" }: { book: Book; mood?: string }) {
  const note = useWorkNote(book.id);
  const characters = book.characters?.length ? book.characters : (note?.characters ?? []);
  const summary = note === undefined || note === null ? null : note.summary;
  const waiting = note === undefined;

  return (
    <article className="book">
      <a className="cover-link" href={book.url} target="_blank" rel="noreferrer" aria-label={`${book.title} on Open Library`}>
        <Cover book={book} />
      </a>
      <div className="book-copy">
        <h2>
          <a href={book.url} target="_blank" rel="noreferrer">
            {book.title}
          </a>
        </h2>
        <p className="by">{authorLine(book)}</p>
        <p className="year">{book.year ? `First published ${book.year}` : "Year unknown"}</p>
        <BookBlurb summary={summary} highlight={book.highlight ?? null} waiting={waiting} />
        {characters.length > 0 ? (
          <ul className="characters" aria-label="Characters">
            {characters.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        ) : null}
        <DramaKit
          title={book.title}
          year={book.year}
          mood={mood}
          summary={summary}
          highlight={book.highlight ?? null}
          characters={characters}
          places={note?.places ?? []}
          waiting={waiting}
        />
        <KeepButton book={book} />
      </div>
    </article>
  );
}

function BookBlurb({
  summary,
  highlight,
  waiting,
}: {
  summary: string | null;
  highlight: string | null;
  waiting: boolean;
}) {
  const sameOpening =
    summary !== null && highlight !== null && summary.toLowerCase().includes(highlight.slice(0, 48).toLowerCase());

  return (
    <div className="blurb">
      {highlight && !sameOpening ? <p className="quote">{highlight}</p> : null}
      {summary ? <p>{summary}</p> : waiting ? <p className="pending">Pulling the summary…</p> : highlight ? null : <p className="pending">No summary on file.</p>}
    </div>
  );
}
