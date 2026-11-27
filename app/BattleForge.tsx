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
import { createSurpriseFighters } from "@/lib/forge-surprise";
import { ChannelBranding } from "./ChannelBranding";
import { ForgePublish } from "./ForgePublish";
import { ForgeTutorial } from "./ForgeTutorial";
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
  "All-out ferocious and relentless — no mercy, no breathing room",
  "Violent, high-stakes, and catastrophic",
  "Operatic destruction with life-or-death intensity",
  "Tense, brutal, and tactical — every hit could end it",
  "Mythic, furious, and world-breaking",
  "Emotional, bitter, and desperate to survive",
  "High-energy berserk spectacle that never lets up",
] as const;

const ENDINGS = [
  "Fighter One lands a charged signature finisher; Fighter Two is knocked out cold and stays down",
  "Fighter Two lands a charged signature finisher; Fighter One is knocked out cold and stays down",
  "Fighter One's ultimate kills Fighter Two in a stylish, non-graphic final blow — body goes still in the dust",
  "Fighter Two's ultimate kills Fighter One in a stylish, non-graphic final blow — body goes still in the dust",
  "A last-second reversal: the underdog's finisher drops the favorite for good; they do not get up",
  "Both fire ultimates; only one survives the impact — the other collapses and does not rise",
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
  name1: "Kite",
  look1:
    "A wiry sky courier in a patched storm-cloak weighted with glass charms, cobalt braids tipped with tiny weather vanes, palms scarred with kite-string maps and eyes full of moving weather, boots leaving temporary glyphs on whatever they touch",
  power1: "Reels the wind into cutting ribbons that rewrite the path of falling debris",
  name2: "Marrow",
  look2:
    "A soft-spoken bone sculptor in lacquered ivory plates over black workwear, chalk-white buzzcut edged in gold fracture lines, a soft face under a cracked golden mask, armor seams glowing whenever a finisher charges",
  power2: "Grows living ivory constructs from impact points that lock opponents mid-strike",
  arena: "A floating bone-and-silk atelier tearing open above a crimson monsoon city",
  style: STYLES[0],
  duration: "30 seconds",
  tone: "All-out ferocious and relentless — no mercy, no breathing room",
  ending: "Fighter One lands a charged signature finisher; Fighter Two is knocked out cold and stays down",
};

function buildPrompt(state: ForgeState) {
  const a = state.name1.trim() || "Fighter One";
  const b = state.name2.trim() || "Fighter Two";
  const powerA = state.power1.trim() || "a signature ability";
  const powerB = state.power2.trim() || "a signature ability";

  return `Create an original ${state.duration} MAXIMUM-INTENSITY Hollywood-meets-anime cinematic battle sequence in the style of ${state.style}. Mood: ${state.tone}. This must feel like the most important fight of their lives: vicious, breathless, and addictive to watch. Theatrical trailer energy crossed with premium anime sakuga — huge scale, emotional close-ups, impossibly stylish motion, and zero dead air. Every second raises the stakes. Prioritize a brutal escalating arc with a clear climax — not limp trading blows, not chill posing.

INTENSITY RULES: Fight like survival is on the line. Hits land hard — shockwaves, debris storms, cracked ground, armor sparking, hair whipping, clothes tearing from force. Faces show rage, fear, grit, and triumph. Speed up after the stare-down: rapid counters, near-misses that shred the environment, momentum swings. Keep geography readable but destruction constant. Make the audience flinch at impacts and lean in for the finisher.

CHARACTERS (both original designs; do not resemble existing copyrighted characters, actors, or franchise costumes):
• ${a}: ${state.look1.trim()}. Ability: ${powerA}.
• ${b}: ${state.look2.trim()}. Ability: ${powerB}.

SETTING: ${state.arena.trim()}. Treat it as a Hollywood set piece and an anime battlefield collapsing in real time — dramatic scale, beautiful violent destruction, readable geography. The arena must shatter, buckle, and erupt from big hits, especially the finisher.

STRUCTURE — five relentless beats, each hotter than the last:
1) ESTABLISH (short): widescreen arena, then a murderously charged stare-down — wind screaming, sparks, silent tension, both ready to end the other. Sell both silhouettes fast.
2) OPENING CLASH (hard): ${a} attacks first with ${powerA} as a blockbuster VFX detonation; ${b} answers with ${powerB} in a vicious stylish reversal. The first exchange should already feel like a climax for a weaker fight.
3) ESCALATION (chaotic): mid-air chase, environment-as-weapon, walls exploding into projectiles, whiplash camera. Each fighter lands a crushing advantage that nearly ends it. Faces expressive; costumes locked; motion ferocious.
4) NEAR FALL (desperate): underdog almost dies — slammed through structure, cracked armor, bloodless but brutal damage language (dirt, sparks, smoke, trembling hands), eyes still burning. Hold just long enough that the comeback hurts.
5) FINISHER (mandatory life-or-death climax): charge-up with camera push-in, sound thinning, energy screaming around the winner's signature ability. Then one decisive ultimate impact — impact frame / smash cut / frozen sakuga still — that remakes the arena and ends the fight. The loser must go down and stay down: knockout or death, no tie, no walk-away. Show the collapse clearly (body hits the ground, lights leave the eyes or breath stops, no getting up). Stylish and non-graphic: no gore, no blood spray, no body horror — finality through silence, dust, and a still body. Resolution: ${state.ending}. Beat on the fallen fighter, then winner's dominant poster pose over them in the settling storm.

CAMERA & PAYOFF: Aggressive Hollywood camera language (crane crashes, violent orbits, smash cuts, handheld chaos into IMAX wides) mixed with anime fight grammar (speed-line storms, multi-impact frames, dramatic stills, afterimage dashes). Hits should feel heavy. Give the finisher the longest, clearest punctuation in the clip. Make the audience feel every blow and know someone lost for good.

VISUAL DIRECTION: ${state.style}; Hollywood blockbuster cinematography blended with high-end anime aesthetics, hyper-appealing original character designs, bold silhouettes, cel-shaded accents or premium animated feature shading as fits the style, anamorphic lens flares, volumetric god rays, sakuga-level motion on key hits, rich color contrast, sparkling energy trails, detailed costumes and materials, raw emotional facial acting, crushing impact with elegant lethal choreography, trailer-grade composition, consistent faces and outfits across shots. Maximum intensity, spectacle over gore: exciting, stylish, non-graphic, defeat final. No logos, existing character names, recognizable franchise designs, borrowed music, or text artifacts. Make it feel like opening-weekend war — the fight that breaks the internet.`;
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
      look1: matchup.look1,
      power1: matchup.power1,
      name2: matchup.name2,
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
