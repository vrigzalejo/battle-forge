"use client";

import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { buildLibraryHref, readLibraryPage } from "@/lib/library-url";
import { DEFAULT_PAGE_SIZE, formatSavedAt } from "@/lib/pagination";
import { queuePendingCharacterLoad } from "@/lib/pending-load";
import { listSavedCharacters, removeCharacter, type SavedCharacter } from "@/lib/saved-characters";
import { ConfirmDialog } from "../ConfirmDialog";
import { TrashIcon, UserIcon } from "../icons";
import { Pagination } from "../Pagination";

export function CharactersPage() {
  const { status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const signedIn = status === "authenticated";

  const page = readLibraryPage(searchParams.get("page"));
  const urlQuery = (searchParams.get("q") || "").trim();

  const [query, setQuery] = useState(urlQuery);
  const [items, setItems] = useState<SavedCharacter[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [pendingRemove, setPendingRemove] = useState<SavedCharacter | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const nextQuery = query.trim();
      if (nextQuery === urlQuery) return;
      router.replace(buildLibraryHref("/characters", 1, nextQuery), { scroll: false });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [query, urlQuery, router]);

  const load = useCallback(
    async (nextPage: number, nextQuery: string) => {
      setBusy(true);
      setError(null);
      try {
        const result = await listSavedCharacters(nextPage, DEFAULT_PAGE_SIZE, nextQuery);
        setItems(result.items);
        setTotal(result.total);
        setTotalPages(result.totalPages);
        const safePage = Math.min(nextPage, Math.max(1, result.totalPages));
        if (safePage !== nextPage) {
          router.replace(buildLibraryHref("/characters", safePage, nextQuery), { scroll: false });
        }
      } catch {
        setError("Could not load characters.");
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
      router.replace(`/signin?callbackUrl=${encodeURIComponent(buildLibraryHref("/characters", page, urlQuery))}`);
      return;
    }
    void load(page, urlQuery);
  }, [status, signedIn, router, load, page, urlQuery]);

  function goToPage(nextPage: number) {
    router.push(buildLibraryHref("/characters", nextPage, urlQuery), { scroll: false });
  }

  function loadIntoForge(character: SavedCharacter, slot: "one" | "two") {
    queuePendingCharacterLoad({ id: character.id, slot });
    router.push("/");
  }

  async function confirmRemove() {
    if (!pendingRemove) return;
    setRemoving(true);
    setError(null);
    try {
      await removeCharacter(pendingRemove.id);
      setPendingRemove(null);
      const nextPage = items.length === 1 && page > 1 ? page - 1 : page;
      if (nextPage !== page) {
        router.replace(buildLibraryHref("/characters", nextPage, urlQuery), { scroll: false });
      } else {
        await load(page, urlQuery);
      }
    } catch {
      setError("Could not remove character.");
    } finally {
      setRemoving(false);
    }
  }

  if (status === "loading" || !signedIn) {
    return (
      <main className="library">
        <p className="note">Loading characters…</p>
      </main>
    );
  }

  return (
    <main className="library">
      <header className="library-hero">
        <p className="settings-kicker">
          <a href="/">← Battle Forge</a>
        </p>
        <h1>Saved characters</h1>
        <p className="library-lead">Use a fighter as One or Two in the forge, or remove them from your roster.</p>
      </header>

      <section className="card">
        <div className="cardhead">ROSTER</div>
        <label className="library-search">
          <span className="visually-hidden">Search characters</span>
          <input
            type="search"
            placeholder="Search by name, look, or ability…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        {error ? <p className="auth-error">{error}</p> : null}
        {items.length === 0 && !busy ? (
          <p className="note">
            {urlQuery
              ? `No characters match “${urlQuery}”.`
              : "No saved characters yet. Save Fighter One or Two from the forge home page."}
          </p>
        ) : (
          <ul className="roster">
            {items.map((character) => (
              <li key={character.id} className="roster-item">
                <div>
                  <strong>{character.name}</strong>
                  <span>{character.power}</span>
                  <time className="roster-saved" dateTime={new Date(character.savedAt).toISOString()}>
                    Saved {formatSavedAt(character.savedAt)}
                  </time>
                </div>
                <div className="roster-actions">
                  <button
                    type="button"
                    className="btn secondary btn-icon"
                    disabled={busy || removing}
                    onClick={() => loadIntoForge(character, "one")}
                  >
                    <UserIcon />
                    Use as One
                  </button>
                  <button
                    type="button"
                    className="btn secondary btn-icon"
                    disabled={busy || removing}
                    onClick={() => loadIntoForge(character, "two")}
                  >
                    <UserIcon />
                    Use as Two
                  </button>
                  <button
                    type="button"
                    className="btn secondary btn-icon roster-remove"
                    disabled={busy || removing}
                    onClick={() => setPendingRemove(character)}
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
        title="Remove character?"
        message={`Remove “${pendingRemove?.name ?? ""}”? This cannot be undone.`}
        busy={removing}
        onCancel={() => {
          if (!removing) setPendingRemove(null);
        }}
        onConfirm={() => void confirmRemove()}
      />
    </main>
  );
}
