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
import { ChannelBranding } from "./ChannelBranding";
import { ForgePublish } from "./ForgePublish";
import { ForgeTutorial } from "./ForgeTutorial";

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
  "All-out ferocious and relentless",
  "High-energy and spectacular",
  "Catastrophic and operatic",
  "Tense and tactical",
  "Mythic and dramatic",
  "Playful with comic timing",
  "Emotional and bittersweet",
] as const;

const ENDINGS = [
  "A last-second comeback that detonates the arena",
  "Fighter One wins with a devastating signature finisher",
  "Fighter Two wins by overwhelming force after almost falling",
  "Interrupted by a bigger threat that makes both look small",
  "They team up against a shared danger",
  "A respectful draw; both walk away iconic",
] as const;

const SURPRISES = [
  {
    name1: "Glitch",
    look1:
      "A teenage courier in a torn hologram hoodie, pixel tears crawling up one cheek, sneakers sparking neon mint",
    power1: "Rewinds the last three seconds of anyone she touches",
    name2: "Static",
    look2:
      "A towering radio-dj villain in chrome headphones and a coat of living signal noise, face half CRT snow",
    power2: "Drops bass shockwaves that shatter concrete into floating speakers",
    arena: "A midnight rooftop concert stage over a city frozen mid-blackout",
  },
  {
    name1: "Ember",
    look1:
      "A sharp fashion-assassin in a burning silk trench, ash-blonde undercut, heels that leave molten footprints",
    power1: "Turns every mirror into a portal of fire she can step through",
    name2: "Frostbite",
    look2:
      "A calm giant in crystal-plated streetwear, breath visible as snow dragons, one eye sealed in ice glass",
    power2: "Freezes motion itself into breakable ice sculptures",
    arena: "A flooded underground mall lit by broken luxury billboards",
  },
  {
    name1: "Null",
    look1:
      "A silent kid in an oversized void hoodie with no mouth visible, hands dripping liquid night",
    power1: "Deletes matter into clean black circles that snap shut",
    name2: "Prism",
    look2:
      "A radiant idol fighter in rainbow armor shards, smile too bright, hair splitting into light beams",
    power2: "Splits into seven colorful clones that strike in sync",
    arena: "A glass cathedral orbiting above a neon megacity",
  },
  {
    name1: "Rivet",
    look1:
      "A scrappy mecha-pilot girl in oil-stained overalls, wrench-sword on her back, goggles reflecting enemy UI",
    power1: "Summons a scrapyard dragon that rebuilds mid-fight",
    name2: "Crown",
    look2:
      "A bored prince in white battle couture, gold circuits under his skin, floating throne shards as weapons",
    power2: "Commands gravity to kneel, crushing foes into elegant spirals",
    arena: "A collapsing sky-bridge between two rival corporate towers",
  },
  {
    name1: "Echo",
    look1:
      "A dancer-fighter with transparent vinyl armor, heartbeat lights under her skin, ribbon mic trailing sparks",
    power1: "Turns sound into solid pink shock-ribbons she can ride",
    name2: "Quake",
    look2:
      "A mountain-born brawler with stone knuckles, seismic tattoos crawling, jacket made of cracked asphalt",
    power2: "Punches fault lines that chase the opponent like living roads",
    arena: "An empty sports stadium under a blood-orange eclipse",
  },
  {
    name1: "Virus",
    look1:
      "A charming hacker in a bioluminescent tracksuit, smile full of code runes, drones orbiting like pets",
    power1: "Infects the arena so walls attack on her cue",
    name2: "Canon",
    look2:
      "A stoic gun-nun in matte black habit armor, rosary of spent shells, eyes glowing kiln-white",
    power2: "Fires silence rounds that erase sound and knock people through walls",
    arena: "A rainy cyber-monastery hanging from a colossal data antenna",
  },
] as const;

type ForgeState = {
  name1: string;
  look1: string;
  power1: string;
  name2: string;
  look2: string;
  power2: string;
  arena: string;
  style: string;
  duration: string;
  tone: string;
  ending: string;
};

const DEFAULTS: ForgeState = {
  name1: "Hex",
  look1:
    "A cocky street sorcerer in a cropped leather jacket covered in floating runes, pink undercut, one chrome fang, eyes like broken neon signs",
  power1: "Writes glowing graffiti that becomes real weapons mid-air",
  name2: "Titan",
  look2:
    "A giant quiet girl in oversized school-uniform armor plates, backpack of sealed stars, soft face under a cracked golden mask",
  power2: "Unleashes a pocket black hole that she spins like a yo-yo",
  arena: "A collapsing vertical neon highway ripping apart through storm clouds above a megacity in freefall",
  style: STYLES[0],
  duration: "30 seconds",
  tone: "All-out ferocious and relentless",
  ending: "A last-second comeback that detonates the arena",
};

function buildPrompt(state: ForgeState) {
  const a = state.name1.trim() || "Fighter One";
  const b = state.name2.trim() || "Fighter Two";

  return `Create an original ${state.duration} Hollywood-meets-anime cinematic battle sequence in the style of ${state.style}. Mood: ${state.tone}. Make it feel like a theatrical trailer fight crossed with premium anime sakuga: huge scale, emotional close-ups, and impossibly stylish motion.

CHARACTERS (both original designs; do not resemble existing copyrighted characters, actors, or franchise costumes):
• ${a}: ${state.look1.trim()}. Ability: ${state.power1.trim()}.
• ${b}: ${state.look2.trim()}. Ability: ${state.power2.trim()}.

SETTING: ${state.arena.trim()}. Treat the location like a Hollywood set piece and an anime battlefield at once — dramatic scale, beautiful destruction, readable geography.

ACTION: Open with a widescreen establishing shot, then a charged anime-style stare-down with wind, sparks, and silent tension. ${a} launches first with a signature ability that fills the frame like a blockbuster VFX beat; ${b} counters with sharper anime timing and a stylish reversal. Escalate through five clear acts: opening clash, mid-air chase, environment used as a weapon, near-defeat close-up, final surge. Mix Hollywood camera language (crane, orbit, smash cut, IMAX-feeling wide) with anime fight grammar (speed lines energy, impact frames, dramatic stills, afterimage dashes). Keep both faces expressive and costumes locked. Finish with: ${state.ending}. End on a heroic final pose worthy of a poster.

VISUAL DIRECTION: ${state.style}; Hollywood blockbuster cinematography blended with high-end anime aesthetics, hyper-appealing original character designs, bold silhouettes, cel-shaded accents or premium animated feature shading as fits the style, anamorphic lens flares, volumetric god rays, sakuga-level motion on key hits, rich color contrast, sparkling energy trails, detailed costumes and materials, emotional facial acting, crushing impact with elegant choreography, trailer-grade composition, consistent faces and outfits across shots. Spectacle over gore: exciting, stylish, non-graphic. No logos, existing character names, recognizable franchise designs, borrowed music, or text artifacts. Make it feel like opening weekend.`;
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
  const [busySlot, setBusySlot] = useState<"one" | "two" | "roster" | null>(null);

  function update<K extends keyof ForgeState>(key: K, value: ForgeState[K]) {
    setState((current) => ({ ...current, [key]: value }));
  }

  function generate(next = state) {
    setResult(buildPrompt(next));
  }

  function surprise() {
    const pick = SURPRISES[Math.floor(Math.random() * SURPRISES.length)];
    const next = { ...state, ...pick };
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
      return;
    }
    try {
      setSaved(await listSavedCharacters());
    } catch {
      setSaved([]);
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
    const next =
      slot === "one"
        ? { ...state, name1: character.name, look1: character.look, power1: character.power }
        : { ...state, name2: character.name, look2: character.look, power2: character.power };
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
        filmmaking tool. Sign in to keep your characters.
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
                <label htmlFor="look1">LOOK & SILHOUETTE</label>
                <textarea id="look1" value={state.look1} onChange={(event) => update("look1", event.target.value)} />
                <label htmlFor="power1">SIGNATURE ABILITY</label>
                <input id="power1" value={state.power1} onChange={(event) => update("power1", event.target.value)} />
                <button type="button" className="btn secondary fighter-save" disabled={busySlot === "one" || !authReady} onClick={() => void saveSlot("one")}>
                  {busySlot === "one" ? "Saving…" : !authReady ? "…" : signedIn ? "Save character" : "Sign in to save"}
                </button>
              </div>
              <div className="fighter">
                <h2>Fighter Two</h2>
                <label htmlFor="name2">NAME</label>
                <input id="name2" value={state.name2} maxLength={40} onChange={(event) => update("name2", event.target.value)} />
                <label htmlFor="look2">LOOK & SILHOUETTE</label>
                <textarea id="look2" value={state.look2} onChange={(event) => update("look2", event.target.value)} />
                <label htmlFor="power2">SIGNATURE ABILITY</label>
                <input id="power2" value={state.power2} onChange={(event) => update("power2", event.target.value)} />
                <button type="button" className="btn secondary fighter-save" disabled={busySlot === "two" || !authReady} onClick={() => void saveSlot("two")}>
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
              <button type="button" className="btn primary" onClick={() => generate()}>
                ✦ Generate battle prompt
              </button>
              <button type="button" className="btn secondary" onClick={surprise}>
                Surprise me ↗
              </button>
            </div>
          </div>

          {signedIn ? (
            <div className="card roster-card">
              <div className="cardhead">03 / SAVED CHARACTERS</div>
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
                        <button type="button" className="btn secondary" onClick={() => loadCharacter(character, "one")}>
                          Use as One
                        </button>
                        <button type="button" className="btn secondary" onClick={() => loadCharacter(character, "two")}>
                          Use as Two
                        </button>
                        <button
                          type="button"
                          className="btn secondary roster-remove"
                          disabled={busySlot === "roster"}
                          onClick={() => void dropCharacter(character.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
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
              <button type="button" className="btn secondary" onClick={() => void copyPrompt()}>
                Copy prompt
              </button>
              <button type="button" className="btn secondary" onClick={downloadPrompt}>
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

      <ForgePublish
        battle={{
          name1: state.name1,
          name2: state.name2,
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
