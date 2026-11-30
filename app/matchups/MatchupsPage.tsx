"use client";

import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { buildLibraryHref, readLibraryPage } from "@/lib/library-url";
import { DEFAULT_PAGE_SIZE, formatSavedAt } from "@/lib/pagination";
import { queuePendingMatchupLoad } from "@/lib/pending-load";
import { listSavedMatchups, removeMatchup, type SavedMatchup } from "@/lib/saved-matchups";
import { ConfirmDialog } from "../ConfirmDialog";
import { LoadIcon, TrashIcon } from "../icons";
import { Pagination } from "../Pagination";

export function MatchupsPage() {
  const { status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const signedIn = status === "authenticated";

  const page = readLibraryPage(searchParams.get("page"));
  const urlQuery = (searchParams.get("q") || "").trim();

  const [query, setQuery] = useState(urlQuery);
  const [items, setItems] = useState<SavedMatchup[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [pendingRemove, setPendingRemove] = useState<SavedMatchup | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const nextQuery = query.trim();
      if (nextQuery === urlQuery) return;
      router.replace(buildLibraryHref("/matchups", 1, nextQuery), { scroll: false });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [query, urlQuery, router]);

  const load = useCallback(
    async (nextPage: number, nextQuery: string) => {
      setBusy(true);
      setError(null);
      try {
        const result = await listSavedMatchups(nextPage, DEFAULT_PAGE_SIZE, nextQuery);
        setItems(result.items);
        setTotal(result.total);
        setTotalPages(result.totalPages);
        const safePage = Math.min(nextPage, Math.max(1, result.totalPages));
        if (safePage !== nextPage) {
          router.replace(buildLibraryHref("/matchups", safePage, nextQuery), { scroll: false });
        }
      } catch {
        setError("Could not load matchups.");
        setItems([]);
      } finally {
        setBusy(false);
      }
    },
    [router],
  );

  useEffect(() => {
    if (status === "loading") return;
    if (!signedIn) {
      router.replace(`/signin?callbackUrl=${encodeURIComponent(buildLibraryHref("/matchups", page, urlQuery))}`);
      return;
    }
    void load(page, urlQuery);
  }, [status, signedIn, router, load, page, urlQuery]);

  function goToPage(nextPage: number) {
    router.push(buildLibraryHref("/matchups", nextPage, urlQuery), { scroll: false });
  }

  function loadIntoForge(matchup: SavedMatchup) {
    queuePendingMatchupLoad(matchup.id);
    router.push("/");
  }

  async function confirmRemove() {
    if (!pendingRemove) return;
    setRemoving(true);
    setError(null);
    try {
      await removeMatchup(pendingRemove.id);
      setPendingRemove(null);
      const nextPage = items.length === 1 && page > 1 ? page - 1 : page;
      if (nextPage !== page) {
        router.replace(buildLibraryHref("/matchups", nextPage, urlQuery), { scroll: false });
      } else {
        await load(page, urlQuery);
      }
    } catch {
      setError("Could not remove matchup.");
    } finally {
      setRemoving(false);
    }
  }

  if (status === "loading" || !signedIn) {
    return (
      <main className="library">
        <p className="note">Loading matchups…</p>
      </main>
    );
  }

  const pendingLabel = pendingRemove ? `${pendingRemove.name1} vs ${pendingRemove.name2}` : "";

  return (
    <main className="library">
      <header className="library-hero">
        <p className="settings-kicker">
          <a href="/">← Battle Forge</a>
        </p>
        <h1>Saved matchups</h1>
        <p className="library-lead">Load a full fight setup back into the forge, or remove ones you no longer need.</p>
      </header>

      <section className="card">
        <div className="cardhead">MATCHUPS</div>
        <label className="library-search">
          <span className="visually-hidden">Search matchups</span>
          <input
            type="search"
            placeholder="Search by fighter, arena, style, or mood…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        {error ? <p className="auth-error">{error}</p> : null}
        {items.length === 0 && !busy ? (
          <p className="note">
            {urlQuery ? `No matchups match “${urlQuery}”.` : "No saved matchups yet. Save one from the forge home page."}
          </p>
        ) : (
          <ul className="roster">
            {items.map((matchup) => (
              <li key={matchup.id} className="roster-item">
                <div>
                  <strong>
                    {matchup.name1} vs {matchup.name2}
                  </strong>
                  <span>{matchup.arena}</span>
                  <time className="roster-saved" dateTime={new Date(matchup.savedAt).toISOString()}>
                    Saved {formatSavedAt(matchup.savedAt)}
                  </time>
                </div>
                <div className="roster-actions">
                  <button
                    type="button"
                    className="btn secondary btn-icon"
                    disabled={busy || removing}
                    onClick={() => loadIntoForge(matchup)}
                  >
                    <LoadIcon />
                    Load in forge
                  </button>
                  <button
                    type="button"
                    className="btn secondary btn-icon roster-remove"
                    disabled={busy || removing}
                    onClick={() => setPendingRemove(matchup)}
                  >
                    <TrashIcon />
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <Pagination page={page} totalPages={totalPages} total={total} disabled={busy || removing} onPageChange={goToPage} />
      </section>

      <ConfirmDialog
        open={Boolean(pendingRemove)}
        title="Remove matchup?"
        message={`Remove “${pendingLabel}”? This cannot be undone.`}
        busy={removing}
        onCancel={() => {
          if (!removing) setPendingRemove(null);
        }}
        onConfirm={() => void confirmRemove()}
      />
    </main>
  );
}
