"use client";

import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  clearPendingCharacterLoad,
  clearPendingMatchupLoad,
  peekPendingCharacterLoad,
  peekPendingMatchupLoad,
  readForgeDraft,
  saveForgeDraft,
} from "@/lib/pending-load";
import { getSavedCharacter, saveCharacter, type SavedCharacter } from "@/lib/saved-characters";
import { getSavedMatchup, saveMatchup, type SavedMatchup } from "@/lib/saved-matchups";
import type { VideoTool } from "@/lib/video-tools";
import { buildBattleFilm, DEFAULT_STORY, rollStory, suggestStory, type FilmMinutes } from "@/lib/battle-film";
import { ANIME_CAST, asAnimeStyle } from "@/lib/forge-ltx";
import { createSurpriseFighters, detectGender, type Gender } from "@/lib/forge-surprise";
import { ChannelBranding } from "./ChannelBranding";
import { CharacterVideoGuide } from "./CharacterVideoGuide";
import { FilmBoard } from "./FilmBoard";
import { ForgePublish } from "./ForgePublish";
import { ForgeTutorial } from "./ForgeTutorial";
import { PublishOptimize } from "./PublishOptimize";
import {
  CopyIcon,
  DownloadIcon,
  LoadIcon,
  SaveIcon,
  ShuffleIcon,
  SignInIcon,
  SparklesIcon,
  SwordsIcon,
  UserIcon,
} from "./icons";

const STYLES = [
  "Hollywood blockbuster × premium anime hybrid",
  "Original anime-inspired cinematic 2D",
  "High-end theatrical 3D animated feature",
  "Stylized 3D animated feature",
  "Anime superhero feature look",
  "Graphic novel motion-comic",
  "Painterly fantasy animation",
  "Retro hand-drawn cel animation",
] as const;

const DURATIONS = ["15 seconds", "30 seconds", "45 seconds", "60 seconds"] as const;

const TONES = [
  "Dragon Ball–level energy war fused with Naruto-speed ninja combat — original moves only",
  "Screaming auras, beam locks, and planet-shaking hits (DBZ/Super vibe) with clone feints and elemental bursts (Naruto vibe)",
  "All-out shonen war intensity — power-up surges, afterimage dashes, world-breaking blows",
  "Mythic and dramatic",
  "All-out ferocious and relentless",
  "High-energy and spectacular",
  "Catastrophic and operatic",
  "Tense and tactical",
] as const;

const ENDINGS = [
  "A last-second comeback that detonates the arena, then freeze on Fighter One's signature poster pose",
  "A last-second comeback that detonates the arena, then freeze on Fighter Two's signature poster pose",
  "A final surge remakes the battlefield, then hold on Fighter One alone in a heroic poster silhouette",
  "A final surge remakes the battlefield, then hold on Fighter Two alone in a heroic poster silhouette",
  "The clash detonates; cut to Fighter One's signature pose as the dust settles — one clear poster frame",
  "The clash detonates; cut to Fighter Two's signature pose as the dust settles — one clear poster frame",
] as const;

const GENDERS: Gender[] = ["female", "male"];

type ForgeState = {
  name1: string;
  gender1: Gender;
  look1: string;
  power1: string;
  name2: string;
  gender2: Gender;
  look2: string;
  power2: string;
  arena: string;
  style: string;
  duration: string;
  tone: string;
  ending: string;
  filmMinutes: FilmMinutes;
  premise: string;
  bond: string;
  want1: string;
  want2: string;
  turn: string;
  lastLine: string;
};

const DEFAULTS: ForgeState = {
  name1: "Kite",
  gender1: "female",
  look1:
    "A female wiry sky courier in a patched storm-cloak weighted with glass charms, cobalt braids tipped with tiny weather vanes, palms scarred with kite-string maps and eyes full of moving weather, boots leaving temporary glyphs on whatever they touch",
  power1: "Reels the wind into cutting ribbons that rewrite the path of falling debris",
  name2: "Marrow",
  gender2: "male",
  look2:
    "A male soft-spoken bone sculptor in lacquered ivory plates over black workwear, chalk-white buzzcut edged in gold fracture lines, a soft face under a cracked golden mask, armor seams glowing whenever a finisher charges",
  power2: "Grows living ivory constructs from impact points that lock opponents mid-strike",
  arena: "A floating bone-and-silk atelier tearing open above a crimson monsoon city",
  style: "Original anime-inspired cinematic 2D",
  duration: "30 seconds",
  tone: "Dragon Ball–level energy war fused with Naruto-speed ninja combat — original moves only",
  ending: "A last-second comeback that detonates the arena, then freeze on Fighter One's signature poster pose",
  filmMinutes: 2,
  ...DEFAULT_STORY,
};

function withStory(draft: ForgeState): ForgeState {
  const story = suggestStory(draft);
  const keep = (value: string, fallback: string) => (value.trim() ? value : fallback);
  return {
    ...draft,
    style: asAnimeStyle(draft.style),
    premise: keep(draft.premise, story.premise),
    bond: keep(draft.bond, story.bond),
    want1: keep(draft.want1, story.want1),
    want2: keep(draft.want2, story.want2),
    turn: keep(draft.turn, story.turn),
    lastLine: keep(draft.lastLine, story.lastLine),
  };
}

function buildPrompt(state: ForgeState) {
  const a = state.name1.trim() || "Fighter One";
  const b = state.name2.trim() || "Fighter Two";
  const lookA = state.look1.trim();
  const lookB = state.look2.trim();
  const powerA = state.power1.trim() || "a signature ability";
  const powerB = state.power2.trim() || "a signature ability";
  const ending = state.ending
    .replaceAll("Fighter One", a)
    .replaceAll("Fighter Two", b);

  const style = asAnimeStyle(state.style);
  return `Create an original ${state.duration} anime battle sequence in the style of ${style}. Mood: ${state.tone}.
${ANIME_CAST}
FIGHT DNA (match this intensity, invent original moves — do NOT copy franchise characters, costumes, logos, hand seals, named techniques, or recognizable designs from Dragon Ball, Naruto, or any other IP):
• Dragon Ball Z / Super energy-war grammar: roaring multi-color power auras, flight dogfights, transformation-level surges, fist collisions that crater the ground, charged blast struggles / beam-pressure locks, shockwave rings that flatten the arena, screams of exertion, planet-shaking hits, sparkling ki trails.
• Naruto-speed ninja grammar: blur-speed dashes, afterimage and clone-like feints, substitution reverses, taijutsu flurries, hand-flash technique casts (original seals only), elemental bursts, terrain traps, breathless close-quarters exchanges that suddenly go long-range.
Fuse both languages in every act. Huge scale, emotional close-ups, premium sakuga motion. Theatrical trailer camera + shonen fight clarity.
CHARACTERS (anime designs only; do not resemble Goku, Vegeta, Naruto, Sasuke, or any copyrighted fighter, actor, or franchise costume):
• ${a}: ${lookA}. Ability: ${powerA}.
• ${b}: ${lookB}. Ability: ${powerB}.
SETTING: ${state.arena.trim()}. Treat it like a Hollywood set piece and a shonen battlefield — dramatic scale, beautiful destruction, readable geography. Terrain should shatter, lift, crater, and get carved by speed trails and aura pressure.
ACTION: Open with a widescreen establishing shot, then a charged stare-down: wind, sparks, silent tension, rising auras, afterimage feints — the calm before a DBZ-scale war and a Naruto-speed opening strike. ${a} launches first with a signature ability that fills the frame like a blockbuster VFX / ultimate technique beat; ${b} counters with sharper ninja timing and a stylish reversal. Escalate through five clear acts: (1) opening clash of raw aura power vs blinding speed, (2) mid-air chase with afterimages, clone-like misdirects, and flight clashes, (3) environment used as a weapon — elemental traps and cratering impacts, (4) near-defeat close-up with a desperate screaming power-up / aura surge, (5) final colliding energy struggle / ultimate technique clash that remakes the arena. Mix Hollywood camera language (crane, orbit, smash cut, IMAX-feeling wide) with fused fight grammar (speed-line storms, impact frames, dramatic stills, afterimage dashes, hand-flash casts, roaring auras, beam-pressure lock, shockwave rings). Keep both faces expressive and costumes locked. Hits must feel world-breaking and breathless. Finish with: ${ending}. End on ONE fighter only in a signature heroic final pose worthy of a movie poster — a clean single-character freeze frame in the settling dust/debris, bold silhouette, face readable, costume locked, aura still flickering. Do not end on both fighters sharing the frame; pick the poster fighter from the finish and hold that one shot.
VISUAL DIRECTION: ${style}. ${ANIME_CAST} High-end shonen anime cinematography, hyper-appealing original character designs, bold silhouettes, cel shading or anime-feature shading, sakuga-level motion on key hits, rich color contrast, sparkling energy trails, roaring auras, elemental particle bursts, detailed costumes, expressive anime faces, crushing impact with elegant choreography, trailer-grade composition, consistent faces and outfits across shots. Spectacle over gore: exciting, stylish, non-graphic. No logos, existing character names, recognizable franchise designs, borrowed music, or text artifacts. Make it feel like the season-finale fight.`;
}

export function BattleForge() {
  const { status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const authReady = status !== "loading";
  const signedIn = status === "authenticated";

  const [state, setState] = useState<ForgeState>(() => withStory(readForgeDraft() ?? DEFAULTS));
  const [result, setResult] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [videoTool, setVideoTool] = useState<VideoTool>("kling");
  const [busySlot, setBusySlot] = useState<"one" | "two" | "matchup" | null>(null);
  const [lastSavedCharacter, setLastSavedCharacter] = useState<SavedCharacter | null>(null);
  const [lastSavedMatchup, setLastSavedMatchup] = useState<SavedMatchup | null>(null);
  const film = useMemo(() => buildBattleFilm(state), [state]);

  function update<K extends keyof ForgeState>(key: K, value: ForgeState[K]) {
    setState((current) => ({ ...current, [key]: value }));
  }

  function generate(next = state) {
    setResult(buildPrompt(next));
  }

  useEffect(() => {
    saveForgeDraft(state);
  }, [state]);

  function surprise() {
    const fighters = createSurpriseFighters();
    const next = {
      ...state,
      ...fighters,
      style: STYLES[Math.floor(Math.random() * STYLES.length)],
      tone: TONES[Math.floor(Math.random() * TONES.length)],
      ending: ENDINGS[Math.floor(Math.random() * ENDINGS.length)],
      ...rollStory(fighters),
    };
    setState(next);
    generate(next);
  }

  function rewriteStory() {
    setState((current) => ({ ...current, ...rollStory(current, current.premise) }));
    showToast("New story");
  }

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(result);
      showToast("Copied to clipboard");
    } catch {
      showToast("Could not copy");
    }
  }

  function downloadPrompt() {
    const blob = new Blob([result], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "original-battle-prompt.txt";
    link.click();
    URL.revokeObjectURL(url);
  }

  function showToast(message: string) {
    setToast(message);
  }

  function applyCharacter(character: SavedCharacter, slot: "one" | "two") {
    const gender = detectGender(character.look);
    setState((current) => {
      const base = readForgeDraft() ?? current;
      const next: ForgeState =
        slot === "one"
          ? {
              ...base,
              name1: character.name,
              gender1: gender,
              look1: character.look,
              power1: character.power,
              // Keep fighter two exactly as-is.
              name2: base.name2,
              gender2: base.gender2,
              look2: base.look2,
              power2: base.power2,
            }
          : {
              ...base,
              name2: character.name,
              gender2: gender,
              look2: character.look,
              power2: character.power,
              // Keep fighter one exactly as-is.
              name1: base.name1,
              gender1: base.gender1,
              look1: base.look1,
              power1: base.power1,
            };
      generate(next);
      return next;
    });
    showToast(`Loaded ${character.name} as Fighter ${slot === "one" ? "One" : "Two"} only`);
  }

  function applyMatchup(matchup: SavedMatchup) {
    setState((current) => {
      const next: ForgeState = {
        ...current,
        name1: matchup.name1,
        gender1: detectGender(matchup.look1),
        look1: matchup.look1,
        power1: matchup.power1,
        name2: matchup.name2,
        gender2: detectGender(matchup.look2),
        look2: matchup.look2,
        power2: matchup.power2,
        arena: matchup.arena,
        style: matchup.style,
        duration: matchup.duration,
        tone: matchup.tone,
        ending: matchup.ending,
      };
      generate(next);
      return next;
    });
    showToast(`Loaded ${matchup.name1} vs ${matchup.name2}`);
  }

  async function saveSlot(slot: "one" | "two") {
    if (!signedIn) {
      router.push(`/signin?callbackUrl=${encodeURIComponent("/")}`);
      return;
    }

    const input =
      slot === "one"
        ? { name: state.name1, look: state.look1, power: state.power1 }
        : { name: state.name2, look: state.look2, power: state.power2 };

    setBusySlot(slot);
    try {
      const saved = await saveCharacter(input);
      setLastSavedCharacter(saved);
      showToast(`Saved ${saved.name}. Open Saved characters anytime to load it again.`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not save character.");
    } finally {
      setBusySlot(null);
    }
  }

  async function saveCurrentMatchup() {
    if (!signedIn) {
      router.push(`/signin?callbackUrl=${encodeURIComponent("/")}`);
      return;
    }

    setBusySlot("matchup");
    try {
      const saved = await saveMatchup(state);
      setLastSavedMatchup(saved);
      showToast(`Saved ${saved.name1} vs ${saved.name2}. Open Saved matchups anytime to load it again.`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not save matchup.");
    } finally {
      setBusySlot(null);
    }
  }

  useEffect(() => {
    setResult(buildPrompt(state));
    // Initial prompt from restored draft or defaults — run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 1600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const appliedLoadKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (status === "loading") return;

    // Character intent must win over matchup intent — otherwise a stale matchup
    // fill would overwrite both fighters when the user only meant to load one slot.
    const pendingCharacter = peekPendingCharacterLoad();
    const pendingMatchupId = pendingCharacter ? null : peekPendingMatchupLoad();
    const characterId = pendingCharacter?.id || searchParams.get("character");
    const matchupId = characterId ? null : pendingMatchupId || searchParams.get("matchup");
    const slot = pendingCharacter?.slot || (searchParams.get("slot") === "two" ? "two" : "one");
    const fromQuery = Boolean(searchParams.get("matchup") || searchParams.get("character"));
    const loadKey = characterId
      ? `character:${characterId}:${slot}`
      : matchupId
        ? `matchup:${matchupId}`
        : null;

    if (!loadKey || appliedLoadKeyRef.current === loadKey) return;

    let cancelled = false;

    async function applyLoad() {
      try {
        if (!signedIn) {
          if (characterId) {
            router.replace(
              `/signin?callbackUrl=${encodeURIComponent(`/?character=${characterId}&slot=${slot}`)}`,
            );
          } else if (matchupId) {
            router.replace(`/signin?callbackUrl=${encodeURIComponent(`/?matchup=${matchupId}`)}`);
          }
          return;
        }

        if (characterId) {
          const character = await getSavedCharacter(characterId);
          if (cancelled || !character) {
            if (!cancelled) showToast("Could not load character.");
            return;
          }
          appliedLoadKeyRef.current = loadKey;
          clearPendingCharacterLoad();
          clearPendingMatchupLoad();
          applyCharacter(character, slot);
        } else if (matchupId) {
          const matchup = await getSavedMatchup(matchupId);
          if (cancelled || !matchup) {
            if (!cancelled) showToast("Could not load matchup.");
            return;
          }
          appliedLoadKeyRef.current = loadKey;
          clearPendingMatchupLoad();
          clearPendingCharacterLoad();
          applyMatchup(matchup);
        }
      } catch {
        if (!cancelled) showToast("Could not load saved item.");
      } finally {
        if (!cancelled && fromQuery) router.replace("/", { scroll: false });
      }
    }

    void applyLoad();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, signedIn, searchParams]);

  return (
    <main className="wrap">
      <div className="top">
        <div className="brand">✳ BATTLE FORGE</div>
        <div className="badge">ORIGINAL CHARACTERS ONLY</div>
      </div>

      <h1>
        Make a clash
        <br />
        worth <span>watching.</span>
      </h1>
      <p className="intro">
        Build two original fighters, give them a reason to fight, then generate a film of spoken clips up to 10
        minutes. Sign in to keep your characters and matchups.
      </p>

      <div className="layout">
        <section>
          <div className="card">
            <div className="cardhead">01 / DESIGN YOUR FIGHTERS</div>
            <div className="fighters">
              <div className="fighter">
                <h2>Fighter One</h2>
                <label htmlFor="name1">NAME</label>
                <input
                  id="name1"
                  name="fighter-one-name"
                  autoComplete="off"
                  value={state.name1}
                  maxLength={40}
                  onChange={(event) => update("name1", event.target.value)}
                />
                <label htmlFor="gender1">GENDER</label>
                <select
                  id="gender1"
                  name="fighter-one-gender"
                  autoComplete="off"
                  value={state.gender1}
                  onChange={(event) => update("gender1", event.target.value as Gender)}
                >
                  {GENDERS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <label htmlFor="look1">LOOK & SILHOUETTE</label>
                <textarea
                  id="look1"
                  name="fighter-one-look"
                  autoComplete="off"
                  value={state.look1}
                  onChange={(event) => update("look1", event.target.value)}
                />
                <label htmlFor="power1">SIGNATURE ABILITY</label>
                <input
                  id="power1"
                  name="fighter-one-power"
                  autoComplete="off"
                  value={state.power1}
                  onChange={(event) => update("power1", event.target.value)}
                />
                <button type="button" className="btn secondary btn-icon fighter-save" disabled={busySlot === "one" || !authReady} onClick={() => void saveSlot("one")}>
                  {signedIn ? <SaveIcon /> : <SignInIcon />}
                  {busySlot === "one" ? "Saving…" : !authReady ? "…" : signedIn ? "Save character" : "Sign in to save"}
                </button>
              </div>
              <div className="fighter">
                <h2>Fighter Two</h2>
                <label htmlFor="name2">NAME</label>
                <input
                  id="name2"
                  name="fighter-two-name"
                  autoComplete="off"
                  value={state.name2}
                  maxLength={40}
                  onChange={(event) => update("name2", event.target.value)}
                />
                <label htmlFor="gender2">GENDER</label>
                <select
                  id="gender2"
                  name="fighter-two-gender"
                  autoComplete="off"
                  value={state.gender2}
                  onChange={(event) => update("gender2", event.target.value as Gender)}
                >
                  {GENDERS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <label htmlFor="look2">LOOK & SILHOUETTE</label>
                <textarea
                  id="look2"
                  name="fighter-two-look"
                  autoComplete="off"
                  value={state.look2}
                  onChange={(event) => update("look2", event.target.value)}
                />
                <label htmlFor="power2">SIGNATURE ABILITY</label>
                <input
                  id="power2"
                  name="fighter-two-power"
                  autoComplete="off"
                  value={state.power2}
                  onChange={(event) => update("power2", event.target.value)}
                />
                <button type="button" className="btn secondary btn-icon fighter-save" disabled={busySlot === "two" || !authReady} onClick={() => void saveSlot("two")}>
                  {signedIn ? <SaveIcon /> : <SignInIcon />}
                  {busySlot === "two" ? "Saving…" : !authReady ? "…" : signedIn ? "Save character" : "Sign in to save"}
                </button>
              </div>
            </div>

            <div className="fields">
              <div className="full">
                <label htmlFor="arena">BATTLEFIELD</label>
                <input id="arena" value={state.arena} onChange={(event) => update("arena", event.target.value)} />
              </div>
              <div>
                <label htmlFor="style">VISUAL STYLE</label>
                <select id="style" value={state.style} onChange={(event) => update("style", event.target.value)}>
                  {STYLES.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="duration">CLIP LENGTH</label>
                <select id="duration" value={state.duration} onChange={(event) => update("duration", event.target.value)}>
                  {DURATIONS.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="tone">MOOD</label>
                <select id="tone" value={state.tone} onChange={(event) => update("tone", event.target.value)}>
                  {TONES.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="ending">ENDING</label>
                <select id="ending" value={state.ending} onChange={(event) => update("ending", event.target.value)}>
                  {ENDINGS.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </div>
              <div className="full">
                <label htmlFor="filmMinutes">FILM LENGTH</label>
                <select
                  id="filmMinutes"
                  value={state.filmMinutes}
                  onChange={(event) => update("filmMinutes", Number(event.target.value) as FilmMinutes)}
                >
                  <option value={2}>2 minutes · 8 clips</option>
                  <option value={5}>5 minutes · 20 clips</option>
                  <option value={10}>10 minutes · 40 clips</option>
                </select>
              </div>
              <div className="full">
                <label htmlFor="premise">WHY THEY FIGHT</label>
                <textarea id="premise" rows={2} value={state.premise} onChange={(event) => update("premise", event.target.value)} />
              </div>
              <div className="full">
                <label htmlFor="bond">WHAT THEY WERE TO EACH OTHER</label>
                <textarea id="bond" rows={2} value={state.bond} onChange={(event) => update("bond", event.target.value)} />
              </div>
              <div className="full">
                <label htmlFor="want1">WHAT {state.name1.trim() || "FIGHTER ONE"} WANTS SAID</label>
                <input id="want1" value={state.want1} onChange={(event) => update("want1", event.target.value)} />
              </div>
              <div className="full">
                <label htmlFor="want2">WHAT {state.name2.trim() || "FIGHTER TWO"} WANTS SAID</label>
                <input id="want2" value={state.want2} onChange={(event) => update("want2", event.target.value)} />
              </div>
              <div className="full">
                <label htmlFor="turn">THE TURN</label>
                <textarea id="turn" rows={2} value={state.turn} onChange={(event) => update("turn", event.target.value)} />
              </div>
              <div className="full">
                <label htmlFor="lastLine">LAST LINE</label>
                <input id="lastLine" value={state.lastLine} onChange={(event) => update("lastLine", event.target.value)} />
              </div>
            </div>

            <div className="actions">
              <button type="button" className="btn primary btn-icon" onClick={() => generate()}>
                <SparklesIcon />
                Generate battle prompt
              </button>
              <button type="button" className="btn secondary btn-icon" onClick={surprise}>
                <ShuffleIcon />
                Surprise me
              </button>
              <button type="button" className="btn secondary btn-icon" onClick={rewriteStory}>
                <ShuffleIcon />
                Rewrite story
              </button>
              <button
                type="button"
                className="btn secondary btn-icon"
                disabled={busySlot === "matchup" || !authReady}
                onClick={() => void saveCurrentMatchup()}
              >
                {signedIn ? <SwordsIcon /> : <SignInIcon />}
                {busySlot === "matchup" ? "Saving…" : !authReady ? "…" : signedIn ? "Save matchup" : "Sign in to save matchup"}
              </button>
            </div>
          </div>

          {signedIn ? (
            <div className="card roster-card library-links">
              <div className="cardhead">03 / YOUR LIBRARY</div>
              <p className="note">
                After you save, open <strong>Saved characters</strong> or <strong>Saved matchups</strong>, then use{" "}
                <strong>Use as One / Two</strong> or <strong>Load in forge</strong> to bring them back.
              </p>
              <div className="actions">
                <a className="btn secondary btn-icon" href="/matchups">
                  <SwordsIcon />
                  Saved matchups
                </a>
                <a className="btn secondary btn-icon" href="/characters">
                  <SaveIcon />
                  Saved characters
                </a>
              </div>

              {lastSavedCharacter ? (
                <div className="library-recent">
                  <p className="library-recent-label">Just saved character</p>
                  <strong>{lastSavedCharacter.name}</strong>
                  <div className="roster-actions">
                    <button
                      type="button"
                      className="btn secondary btn-icon"
                      onClick={() => applyCharacter(lastSavedCharacter, "one")}
                    >
                      <UserIcon />
                      Use as One
                    </button>
                    <button
                      type="button"
                      className="btn secondary btn-icon"
                      onClick={() => applyCharacter(lastSavedCharacter, "two")}
                    >
                      <UserIcon />
                      Use as Two
                    </button>
                    <a className="btn secondary btn-icon" href="/characters">
                      <LoadIcon />
                      Open roster
                    </a>
                  </div>
                </div>
              ) : null}

              {lastSavedMatchup ? (
                <div className="library-recent">
                  <p className="library-recent-label">Just saved matchup</p>
                  <strong>
                    {lastSavedMatchup.name1} vs {lastSavedMatchup.name2}
                  </strong>
                  <div className="roster-actions">
                    <button
                      type="button"
                      className="btn secondary btn-icon"
                      onClick={() => applyMatchup(lastSavedMatchup)}
                    >
                      <LoadIcon />
                      Load in forge
                    </button>
                    <a className="btn secondary btn-icon" href="/matchups">
                      <SwordsIcon />
                      Open matchups
                    </a>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </section>

        <section>
          <div className="card">
            <div className="cardhead">02 / YOUR VIDEO PROMPT</div>
            <div className="output">
              <textarea id="result" aria-label="Generated video prompt" spellCheck={false} value={result} readOnly />
            </div>
            <div className="actions">
              <button type="button" className="btn secondary btn-icon" onClick={() => void copyPrompt()}>
                <CopyIcon />
                Copy prompt
              </button>
              <button type="button" className="btn secondary btn-icon" onClick={downloadPrompt}>
                <DownloadIcon />
                Download .txt
              </button>
            </div>
            <p className="note">
              This box is the short single prompt. The story film below splits the same fight into 15-second clips with
              dialogue. Generate the character stills, then paste one clip at a time.
            </p>
          </div>
          <div className="foot">BUILT FOR NEW WORLDS · NOT FRANCHISE CHARACTERS</div>
        </section>
      </div>

      <FilmBoard film={film} onCopied={showToast} />
      <CharacterVideoGuide battle={state} onCopied={showToast} />

      <ForgeTutorial
        battle={state}
        path={videoTool}
        onPathChange={setVideoTool}
        hasPrompt={Boolean(result.trim())}
        onCopyPrompt={() => void copyPrompt()}
        onCopied={showToast}
        onBattleChange={(patch) => {
          setState((current) => {
            const next: ForgeState = {
              ...current,
              name1: patch.name1 ?? current.name1,
              look1: patch.look1 ?? current.look1,
              power1: patch.power1 ?? current.power1,
              name2: patch.name2 ?? current.name2,
              look2: patch.look2 ?? current.look2,
              power2: patch.power2 ?? current.power2,
              arena: patch.arena ?? current.arena,
              style: patch.style ?? current.style,
              duration: patch.duration ?? current.duration,
              tone: patch.tone ?? current.tone,
              ending: patch.ending ?? current.ending,
            };
            generate(next);
            return next;
          });
        }}
      />

      <PublishOptimize />

      <ForgePublish
        battle={{
          name1: state.name1,
          name2: state.name2,
          look1: state.look1,
          look2: state.look2,
          power1: state.power1,
          power2: state.power2,
          arena: state.arena,
          style: state.style,
          tone: state.tone,
          duration: state.duration,
        }}
        onCopied={showToast}
      />

      <ChannelBranding onCopied={showToast} />

      <div className={`toast${toast ? " show" : ""}`} role="status" aria-live="polite">
        {toast}
      </div>
    </main>
  );
}
