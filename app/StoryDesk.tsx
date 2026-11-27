"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  listSavedStories,
  migrateLegacySavedStories,
  readCurrentSeed,
  removeStory,
  saveStory,
  storyFromSeed,
  writeCurrentSeed,
  type SavedStory,
} from "@/lib/saved-stories";
import { DramaKit } from "./DramaKit";

function newSeed() {
  return Math.floor(Math.random() * 1_000_000_000) || 1;
}

export function StoryDesk() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [seed, setSeed] = useState<number | null>(null);
  const [saved, setSaved] = useState<SavedStory[]>([]);
  const [savedNow, setSavedNow] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const current = readCurrentSeed() ?? newSeed();
    setSeed(current);
    writeCurrentSeed(current);
  }, []);

  useEffect(() => {
    if (status !== "authenticated" || seed === null) {
      if (status === "unauthenticated") {
        setSaved([]);
        setSavedNow(false);
      }
      return;
    }

    let cancelled = false;

    async function load() {
      try {
        const stories = await migrateLegacySavedStories();
        if (cancelled) return;
        setSaved(stories);
        setSavedNow(stories.some((item) => item.seed === seed));
      } catch {
        if (cancelled) return;
        setSaved([]);
        setSavedNow(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [status, seed]);

  function openSeed(next: number) {
    const value = next >>> 0 || 1;
    setSeed(value);
    writeCurrentSeed(value);
    setSavedNow(saved.some((item) => item.seed === value));
  }

  function rollAnother() {
    openSeed(newSeed());
  }

  async function keepStory() {
    if (seed === null || busy) return;
    if (status !== "authenticated") {
      router.push(`/signin?callbackUrl=${encodeURIComponent("/")}`);
      return;
    }

    setBusy(true);
    try {
      await saveStory(seed);
      const stories = await listSavedStories();
      setSaved(stories);
      setSavedNow(true);
    } finally {
      setBusy(false);
    }
  }

  async function dropStory(target: number) {
    if (busy || status !== "authenticated") return;
    setBusy(true);
    try {
      await removeStory(target);
      const next = await listSavedStories();
      setSaved(next);
      setSavedNow(seed !== null && next.some((item) => item.seed === seed));
    } finally {
      setBusy(false);
    }
  }

  if (seed === null) {
    return (
      <main className="story-pending" aria-busy="true" aria-live="polite">
        <section className="intro">
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-line skeleton-line-short" />
        </section>
      </main>
    );
  }

  const story = storyFromSeed(seed);
  const signedIn = status === "authenticated" && Boolean(session?.user);

  return (
    <main>
      <section className="intro">
        <h1>{story.title}</h1>
        <p>{story.logline}</p>
        <p className="by">{story.mood}</p>
      </section>
      <div className="story-actions">
        <button type="button" className="copy-kit another" onClick={rollAnother}>
          Another story
        </button>
        <button type="button" className="copy-kit" onClick={() => void keepStory()} disabled={savedNow || busy}>
          {savedNow ? "Saved" : busy ? "Saving…" : signedIn ? "Save story" : "Sign in to save"}
        </button>
      </div>
      {signedIn && saved.length > 0 ? (
        <section className="saved-stories" aria-label="Saved stories">
          <h2>Saved stories</h2>
          <ul>
            {saved.map((item) => (
              <li key={item.seed}>
                <button type="button" className="saved-open" onClick={() => openSeed(item.seed)} aria-current={item.seed === seed ? "true" : undefined}>
                  <strong>{item.title}</strong>
                  <span>
                    {item.mood} · {item.logline}
                  </span>
                </button>
                <button type="button" className="saved-remove" onClick={() => void dropStory(item.seed)} disabled={busy}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <DramaKit
        title={story.title}
        author=""
        year={story.year}
        mood={story.mood}
        summary={null}
        highlight={null}
        characters={story.characters}
        places={story.places}
        waiting={false}
        original
      />
    </main>
  );
}
