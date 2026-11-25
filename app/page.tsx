import { Suspense } from "react";
import { BookCard } from "./BookCard";
import { SummaryProvider } from "./SummaryProvider";
import { collectionHref, collections, getBooks, getCollection } from "@/lib/books";

type Search = { collection?: string; q?: string; page?: string };

export default async function HomePage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const collection = getCollection(params.collection);
  const query = (params.q ?? "").trim();

  return (
    <main>
      <section className="intro">
        <h1>{collection.name}</h1>
        <p>{collection.line}</p>
      </section>

      <form className="search" action="/" method="get">
        {collection.id !== "pocket" ? <input type="hidden" name="collection" value={collection.id} /> : null}
        <label htmlFor="q">Search this collection</label>
        <div className="search-row">
          <input id="q" name="q" defaultValue={query} placeholder="Title or author" maxLength={80} />
          <button type="submit">Search</button>
        </div>
      </form>

      <nav className="collections" aria-label="Collections">
        {collections.map((item) => (
          <a
            key={item.id}
            href={collectionHref(item.id, query)}
            aria-current={item.id === collection.id ? "page" : undefined}
          >
            {item.name}
          </a>
        ))}
      </nav>

      <Suspense fallback={<p className="status">Pulling this collection…</p>}>
        <Results params={params} />
      </Suspense>
    </main>
  );
}

async function Results({ params }: { params: Search }) {
  const data = await getBooks(params);
  const countLabel = new Intl.NumberFormat("en").format(data.total);

  return (
    <section className="results" aria-live="polite">
      <p className="count">
        {data.error
          ? data.error
          : data.query
            ? `${countLabel} matches for “${data.query}”`
            : `${countLabel} works with a Pocket Books edition`}
      </p>

      {data.books.length > 0 ? (
        <SummaryProvider ids={data.books.map((book) => book.id)}>
          <div className="grid">
            {data.books.map((book) => (
              <BookCard key={book.id} book={book} mood={data.collection.id === "pocket" ? "drama" : data.collection.name.toLowerCase()} />
            ))}
          </div>
        </SummaryProvider>
      ) : data.error ? null : (
        <p className="status">Nothing in this collection matched.</p>
      )}

      {data.books.length > 0 ? (
        <nav className="pager" aria-label="Pages">
          {data.page > 1 ? (
            <a href={collectionHref(data.collection.id, data.query, data.page - 1)}>Previous</a>
          ) : (
            <span>Previous</span>
          )}
          <p>
            Page {data.page} of {new Intl.NumberFormat("en").format(data.pageCount)}
          </p>
          {data.page < data.pageCount ? (
            <a href={collectionHref(data.collection.id, data.query, data.page + 1)}>Next</a>
          ) : (
            <span>Next</span>
          )}
        </nav>
      ) : null}

      <p className="source">
        Pulled from Open Library. A title is here when that work has a Pocket Books edition. The summary, opening
        line, and characters come from that record. The year is the work’s first publication, and subject shelves
        follow Open Library’s tags.
      </p>
    </section>
  );
}
