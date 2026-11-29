"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  listSavedCharacters,
  removeCharacter,
  saveCharacter,
  type SavedCharacter,
} from "@/lib/saved-characters";
import {
  listSavedMatchups,
  removeMatchup,
  saveMatchup,
  type SavedMatchup,
} from "@/lib/saved-matchups";
import { createSurpriseFighters, detectGender, type Gender } from "@/lib/forge-surprise";
import { ChannelBranding } from "./ChannelBranding";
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
  TrashIcon,
  UserIcon,
} from "./icons";

const STYLES = [
  "Hollywood blockbuster × premium anime hybrid",
  "Original anime-inspired cinematic 2D",
  "High-end theatrical 3D animated feature",
  "Stylized 3D animated feature",
  "Grounded live-action superhero look",
  "Graphic novel motion-comic",
  "Painterly fantasy animation",
  "Retro hand-drawn cel animation",
] as const;

const DURATIONS = ["15 seconds", "30 seconds", "45 seconds", "60 seconds"] as const;

const TONES = [
  "All-out shonen war intensity — screaming auras, planet-shaking hits",
  "Mythic and dramatic",
  "All-out ferocious and relentless",
  "High-energy and spectacular",
  "Catastrophic and operatic",
  "Tense and tactical",
  "Emotional and bittersweet",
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
  style: "Graphic novel motion-comic",
  duration: "30 seconds",
  tone: "All-out shonen war intensity — screaming auras, planet-shaking hits",
  ending: "A last-second comeback that detonates the arena, then freeze on Fighter One's signature poster pose",
};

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

  return `Create an original ${state.duration} Hollywood-meets-anime cinematic battle sequence in the style of ${state.style}. Mood: ${state.tone}. Make it feel like a theatrical trailer fight crossed with premium anime sakuga at classic shonen climax intensity: screaming power auras, afterimage dashes, beam-clash pressure, cratered ground, wind blasting away from every hit, huge scale, emotional close-ups, and impossibly stylish motion. Push the energy like the most legendary anime war arcs — without copying any franchise characters, costumes, or named techniques.
CHARACTERS (both original designs; do not resemble existing copyrighted characters, actors, or franchise costumes):
• ${a}: ${lookA}. Ability: ${powerA}.
• ${b}: ${lookB}. Ability: ${powerB}.
SETTING: ${state.arena.trim()}. Treat the location like a Hollywood set piece and an anime battlefield at once — dramatic scale, beautiful destruction, readable geography. Terrain should shatter, lift, and crater under the force of the fight.
ACTION: Open with a widescreen establishing shot, then a charged anime-style stare-down with wind, sparks, silent tension, and rising auras. ${a} launches first with a signature ability that fills the frame like a blockbuster VFX beat; ${b} counters with sharper anime timing and a stylish reversal. Escalate through five clear acts: opening clash, mid-air chase with afterimages, environment used as a weapon, near-defeat close-up with a desperate power surge, final surge into a colliding energy struggle that remakes the arena. Mix Hollywood camera language (crane, orbit, smash cut, IMAX-feeling wide) with hard shonen fight grammar (speed-line storms, impact frames, dramatic stills, afterimage dashes, aura flares, shockwave rings). Keep both faces expressive and costumes locked. Hits must feel world-breaking and breathless. Finish with: ${ending}. End on ONE fighter only in a signature heroic final pose worthy of a movie poster — a clean single-character freeze frame in the settling dust/debris, bold silhouette, face readable, costume locked, aura still flickering. Do not end on both fighters sharing the frame; pick the poster fighter from the finish and hold that one shot.
VISUAL DIRECTION: ${state.style}; Hollywood blockbuster cinematography blended with high-end anime aesthetics, hyper-appealing original character designs, bold silhouettes, cel-shaded accents or premium animated feature shading as fits the style, anamorphic lens flares, volumetric god rays, sakuga-level motion on key hits, rich color contrast, sparkling energy trails, roaring auras, detailed costumes and materials, emotional facial acting, crushing impact with elegant choreography, trailer-grade composition, consistent faces and outfits across shots. Spectacle over gore: exciting, stylish, non-graphic. No logos, existing character names, recognizable franchise designs, borrowed music, or text artifacts. Make it feel like opening weekend — the fight that ends the season.`;
}

export function BattleForge() {
  const { status } = useSession();
  const router = useRouter();
  const authReady = status !== "loading";
  const signedIn = status === "authenticated";

  const [state, setState] = useState<ForgeState>(DEFAULTS);
  const [result, setResult] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [saved, setSaved] = useState<SavedCharacter[]>([]);
  const [matchups, setMatchups] = useState<SavedMatchup[]>([]);
  const [busySlot, setBusySlot] = useState<"one" | "two" | "roster" | "matchup" | "matchups" | null>(null);

  function update<K extends keyof ForgeState>(key: K, value: ForgeState[K]) {
    setState((current) => ({ ...current, [key]: value }));
  }

  function generate(next = state) {
    setResult(buildPrompt(next));
  }

  function surprise() {
    const next = {
      ...state,
      ...createSurpriseFighters(),
      style: STYLES[Math.floor(Math.random() * STYLES.length)],
      tone: TONES[Math.floor(Math.random() * TONES.length)],
      ending: ENDINGS[Math.floor(Math.random() * ENDINGS.length)],
    };
    setState(next);
    generate(next);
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

  async function refreshSaved() {
    if (!signedIn) {
      setSaved([]);
      setMatchups([]);
      return;
    }
    try {
      const [characters, savedMatchups] = await Promise.all([listSavedCharacters(), listSavedMatchups()]);
      setSaved(characters);
      setMatchups(savedMatchups);
    } catch {
      setSaved([]);
      setMatchups([]);
    }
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
      await saveCharacter(input);
      await refreshSaved();
      showToast(`Saved ${input.name.trim() || "character"}`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not save character.");
    } finally {
      setBusySlot(null);
    }
  }

  function loadCharacter(character: SavedCharacter, slot: "one" | "two") {
    const gender = detectGender(character.look);
    const next =
      slot === "one"
        ? { ...state, name1: character.name, gender1: gender, look1: character.look, power1: character.power }
        : { ...state, name2: character.name, gender2: gender, look2: character.look, power2: character.power };
    setState(next);
    generate(next);
    showToast(`Loaded ${character.name} as Fighter ${slot === "one" ? "One" : "Two"}`);
  }

  async function dropCharacter(id: string) {
    if (!signedIn) return;
    setBusySlot("roster");
    try {
      await removeCharacter(id);
      await refreshSaved();
      showToast("Character removed");
    } catch {
      showToast("Could not remove character.");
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
      await saveMatchup(state);
      await refreshSaved();
      const label = `${state.name1.trim() || "Fighter One"} vs ${state.name2.trim() || "Fighter Two"}`;
      showToast(`Saved ${label}`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not save matchup.");
    } finally {
      setBusySlot(null);
    }
  }

  function loadMatchup(matchup: SavedMatchup) {
    const next = {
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
    setState(next);
    generate(next);
    showToast(`Loaded ${matchup.name1} vs ${matchup.name2}`);
  }

  async function dropMatchup(id: string) {
    if (!signedIn) return;
    setBusySlot("matchups");
    try {
      await removeMatchup(id);
      await refreshSaved();
      showToast("Matchup removed");
    } catch {
      showToast("Could not remove matchup.");
    } finally {
      setBusySlot(null);
    }
  }

  useEffect(() => {
    setResult(buildPrompt(DEFAULTS));
  }, []);

  useEffect(() => {
    if (status === "loading") return;
    void refreshSaved();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 1600);
    return () => window.clearTimeout(timer);
  }, [toast]);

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
        Build two original fighters, pick the arena and mood, then generate a ready-to-use video prompt for your AI
        filmmaking tool. Sign in to keep your characters and matchups.
      </p>

      <div className="layout">
        <section>
          <div className="card">
            <div className="cardhead">01 / DESIGN YOUR FIGHTERS</div>
            <div className="fighters">
              <div className="fighter">
                <h2>Fighter One</h2>
                <label htmlFor="name1">NAME</label>
                <input id="name1" value={state.name1} maxLength={40} onChange={(event) => update("name1", event.target.value)} />
                <label htmlFor="gender1">GENDER</label>
                <select id="gender1" value={state.gender1} onChange={(event) => update("gender1", event.target.value as Gender)}>
                  {GENDERS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <label htmlFor="look1">LOOK & SILHOUETTE</label>
                <textarea id="look1" value={state.look1} onChange={(event) => update("look1", event.target.value)} />
                <label htmlFor="power1">SIGNATURE ABILITY</label>
                <input id="power1" value={state.power1} onChange={(event) => update("power1", event.target.value)} />
                <button type="button" className="btn secondary btn-icon fighter-save" disabled={busySlot === "one" || !authReady} onClick={() => void saveSlot("one")}>
                  {signedIn ? <SaveIcon /> : <SignInIcon />}
                  {busySlot === "one" ? "Saving…" : !authReady ? "…" : signedIn ? "Save character" : "Sign in to save"}
                </button>
              </div>
              <div className="fighter">
                <h2>Fighter Two</h2>
                <label htmlFor="name2">NAME</label>
                <input id="name2" value={state.name2} maxLength={40} onChange={(event) => update("name2", event.target.value)} />
                <label htmlFor="gender2">GENDER</label>
                <select id="gender2" value={state.gender2} onChange={(event) => update("gender2", event.target.value as Gender)}>
                  {GENDERS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <label htmlFor="look2">LOOK & SILHOUETTE</label>
                <textarea id="look2" value={state.look2} onChange={(event) => update("look2", event.target.value)} />
                <label htmlFor="power2">SIGNATURE ABILITY</label>
                <input id="power2" value={state.power2} onChange={(event) => update("power2", event.target.value)} />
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
            <>
              <div className="card roster-card">
                <div className="cardhead">03 / SAVED MATCHUPS</div>
                {matchups.length === 0 ? (
                  <p className="note">No saved matchups yet. Save the full fight setup to reopen it later.</p>
                ) : (
                  <ul className="roster">
                    {matchups.map((matchup) => (
                      <li key={matchup.id} className="roster-item">
                        <div>
                          <strong>
                            {matchup.name1} vs {matchup.name2}
                          </strong>
                          <span>{matchup.arena}</span>
                        </div>
                        <div className="roster-actions">
                          <button type="button" className="btn secondary btn-icon" onClick={() => loadMatchup(matchup)}>
                            <LoadIcon />
                            Load matchup
                          </button>
                          <button
                            type="button"
                            className="btn secondary btn-icon roster-remove"
                            disabled={busySlot === "matchups"}
                            onClick={() => void dropMatchup(matchup.id)}
                          >
                            <TrashIcon />
                            Remove
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="card roster-card">
                <div className="cardhead">04 / SAVED CHARACTERS</div>
                {saved.length === 0 ? (
                  <p className="note">No saved characters yet. Save Fighter One or Two to build your roster.</p>
                ) : (
                  <ul className="roster">
                    {saved.map((character) => (
                      <li key={character.id} className="roster-item">
                        <div>
                          <strong>{character.name}</strong>
                          <span>{character.power}</span>
                        </div>
                        <div className="roster-actions">
                          <button type="button" className="btn secondary btn-icon" onClick={() => loadCharacter(character, "one")}>
                            <UserIcon />
                            Use as One
                          </button>
                          <button type="button" className="btn secondary btn-icon" onClick={() => loadCharacter(character, "two")}>
                            <UserIcon />
                            Use as Two
                          </button>
                          <button
                            type="button"
                            className="btn secondary btn-icon roster-remove"
                            disabled={busySlot === "roster"}
                            onClick={() => void dropCharacter(character.id)}
                          >
                            <TrashIcon />
                            Remove
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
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
              Tip: Generate this as several short shots if your video tool struggles with long clips. Add dialogue or
              sound design in a separate pass.
            </p>
          </div>
          <div className="foot">BUILT FOR NEW WORLDS · NOT FRANCHISE CHARACTERS</div>
        </section>
      </div>

      <ForgeTutorial hasPrompt={Boolean(result.trim())} onCopyPrompt={() => void copyPrompt()} />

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
