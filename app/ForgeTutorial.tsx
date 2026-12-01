"use client";

import { useMemo, useState } from "react";
import {
  buildLtxBeatPlan,
  buildPortraitPrompt,
  formatLtxBeatPack,
  type LtxForgeInput,
} from "@/lib/forge-ltx";
import type { VideoTool } from "@/lib/video-tools";
import { CopyIcon, DownloadIcon, ExternalLinkIcon } from "./icons";

type LtxRes = "720p" | "1080p";

export function ForgeTutorial({
  battle,
  path,
  onPathChange,
  onBattleChange,
  onCopyPrompt,
  onCopied,
  hasPrompt,
}: {
  battle: LtxForgeInput;
  path: VideoTool;
  onPathChange: (path: VideoTool) => void;
  onBattleChange?: (patch: Partial<LtxForgeInput>) => void;
  onCopyPrompt: () => void;
  onCopied: (message: string) => void;
  hasPrompt: boolean;
}) {
  const [ltxRes, setLtxRes] = useState<LtxRes>("720p");

  const ltxPlan = useMemo(
    () => buildLtxBeatPlan(battle, "rtx5070", ltxRes),
    [battle, ltxRes],
  );

  function patchBattle<K extends keyof LtxForgeInput>(key: K, value: LtxForgeInput[K]) {
    onBattleChange?.({ [key]: value });
  }

  async function copyText(label: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      onCopied?.(label);
    } catch {
      onCopied?.("Could not copy");
    }
  }

  function downloadBeatPack() {
    const blob = new Blob([formatLtxBeatPack(ltxPlan)], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const a = battle.name1.trim() || "fighter-one";
    const b = battle.name2.trim() || "fighter-two";
    link.download = `ltx-beats-${a}-vs-${b}.txt`.replace(/\s+/g, "-").toLowerCase();
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="card guide-card" aria-labelledby="guide-title">
      <div className="cardhead" id="guide-title">
        04 / HOW TO MAKE THE VIDEO
      </div>

      <p className="guide-lead">
        Pick a tool. Follow the short steps.{" "}
        {path === "ltx"
          ? "Copy prompts here, then generate in LTX Desktop on your RTX 5070 (Image to Video → Extend)."
          : path === "comfy"
            ? "Copy prompts here, then run Image to Video in ComfyUI on your RTX 5070 (Wan 2.2 · start frame → continue)."
            : path === "flow"
              ? "Google Flow: short Veo clips + Scenebuilder, then publish."
              : path === "grok"
                ? "Grok Imagine: stills → Video from the face-off → Extend / next beat."
                : "Kling is strongest for fights. Paste the battle prompt, lock faces if you can, then generate."}
      </p>

      <div className="guide-tabs" role="tablist" aria-label="Video tool">
        <button
          type="button"
          role="tab"
          aria-selected={path === "kling"}
          className={`guide-tab${path === "kling" ? " active" : ""}`}
          onClick={() => onPathChange("kling")}
        >
          Kling
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={path === "flow"}
          className={`guide-tab${path === "flow" ? " active" : ""}`}
          onClick={() => onPathChange("flow")}
        >
          Google Flow
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={path === "grok"}
          className={`guide-tab${path === "grok" ? " active" : ""}`}
          onClick={() => onPathChange("grok")}
        >
          Grok Imagine
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={path === "ltx"}
          className={`guide-tab${path === "ltx" ? " active" : ""}`}
          onClick={() => onPathChange("ltx")}
        >
          LTX Desktop
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={path === "comfy"}
          className={`guide-tab${path === "comfy" ? " active" : ""}`}
          onClick={() => onPathChange("comfy")}
        >
          ComfyUI
        </button>
      </div>

      {path === "kling" ? (
        <>
          <div className="guide-actions">
            <button type="button" className="btn primary btn-icon" onClick={onCopyPrompt} disabled={!hasPrompt}>
              <CopyIcon />
              Copy battle prompt
            </button>
            <a className="btn secondary btn-icon" href="https://kling.ai" target="_blank" rel="noreferrer">
              <ExternalLinkIcon />
              Open Kling
            </a>
          </div>

          <ol className="guide-steps">
            <li>
              <h3>Open Kling → Video</h3>
              <p>
                Prefer <strong>Kling 4.0</strong>. Draft at 720p. Final take at 1080p.
              </p>
            </li>
            <li>
              <h3>Paste the prompt</h3>
              <p>
                Click <strong>Copy battle prompt</strong>. Paste into Kling. Set length to match your clip (
                {battle.duration}).
              </p>
            </li>
            <li>
              <h3>Optional: lock faces</h3>
              <p>Generate a still of each fighter. Attach those images if Kling supports references.</p>
            </li>
            <li>
              <h3>Generate 2–4 takes</h3>
              <p>Keep the clearest fight. If a long clip fails, make three short ones and cut them together.</p>
            </li>
            <li>
              <h3>Download</h3>
              <p>Save the best take. Use the next section to package and publish.</p>
            </li>
          </ol>

          <div className="guide-tips">
            <p>
              <strong>Tip:</strong> Longer clips cost more credits. Draft short, then spend on one clean 1080p take.
            </p>
            <p>
              <strong>Always:</strong> original characters only — no franchise fighters or logoed costumes.
            </p>
          </div>
        </>
      ) : path === "flow" ? (
        <>
          <div className="guide-actions">
            <button type="button" className="btn primary btn-icon" onClick={onCopyPrompt} disabled={!hasPrompt}>
              <CopyIcon />
              Copy battle prompt
            </button>
            <a className="btn secondary btn-icon" href="https://flow.google.com/" target="_blank" rel="noreferrer">
              <ExternalLinkIcon />
              Open Google Flow
            </a>
          </div>

          <ol className="guide-steps">
            <li>
              <h3>Open Flow</h3>
              <p>
                Chrome or Edge, age 18+. Start a project named after your battle at{" "}
                <a href="https://flow.google.com/" target="_blank" rel="noreferrer">
                  flow.google.com
                </a>
                .
              </p>
            </li>
            <li>
              <h3>Make two face stills</h3>
              <p>
                Switch to <strong>Image</strong>. One portrait per fighter. Download both.
              </p>
            </li>
            <li>
              <h3>Switch to Video</h3>
              <p>
                Prefer <strong>Veo</strong>. About <strong>8 seconds</strong> per clip. 9:16 for Shorts, 16:9 for wide.
              </p>
            </li>
            <li>
              <h3>Make three short clips</h3>
              <p>Opening · mid fight · finisher. Add the portraits each time. Reuse clean face frames after clip 1.</p>
            </li>
            <li>
              <h3>Assemble in Scenebuilder</h3>
              <p>Drop clips in order, trim, download. Then use the next section to publish.</p>
            </li>
          </ol>

          <div className="guide-tips">
            <p>
              <strong>Tip:</strong> Free accounts get a small daily credit allotment. Veo Lite uses fewer credits.
            </p>
            <p>
              <strong>Always:</strong> original characters only — no franchise fighters or logoed costumes.
            </p>
          </div>
        </>
      ) : path === "grok" ? (
        <>
          <p className="ltx-why">
            One workflow, two apps: <strong>Battle Forge</strong> writes the prompts · <strong>Grok Imagine</strong>{" "}
            turns them into stills and video. For a <strong>{battle.duration}</strong> fight, start from a face-off
            still (Image → Video), paste one beat at a time, then <strong>Extend</strong> or continue from a last frame
            toward ~{ltxPlan.targetSeconds}s.
          </p>

          <div className="ltx-consistency">
            <p className="ltx-plan-kicker">Match Grok Imagine</p>
            <h3>Image stills → Video from first frame</h3>
            <ol className="ltx-checklist">
              <li>
                Open{" "}
                <a href="https://grok.com/imagine" target="_blank" rel="noreferrer">
                  grok.com/imagine
                </a>{" "}
                (paid Grok / X plan for Imagine usage).
              </li>
              <li>
                <strong>Image:</strong> generate a portrait of each fighter (still prompts below), then a combined
                face-off. Multi-reference edit helps if Imagine offers it.
              </li>
              <li>
                <strong>Video:</strong> use the face-off as the starting image / first frame. Paste Beat 1 as motion
                only. Prefer ~6–10s, <strong>9:16</strong> for Shorts.
              </li>
              <li>
                Continue with <strong>Extend</strong> when available, or start the next beat from a clean last frame.
                Avoid long text-only video if faces drift.
              </li>
            </ol>
            <div className="guide-actions ltx-plan-actions">
              <button
                type="button"
                className="btn secondary btn-icon"
                onClick={() =>
                  void copyText(
                    "Copied Fighter One portrait prompt",
                    buildPortraitPrompt(battle.name1, battle.look1, battle.style),
                  )
                }
              >
                <CopyIcon />
                Copy Fighter One still prompt
              </button>
              <button
                type="button"
                className="btn secondary btn-icon"
                onClick={() =>
                  void copyText(
                    "Copied Fighter Two portrait prompt",
                    buildPortraitPrompt(battle.name2, battle.look2, battle.style),
                  )
                }
              >
                <CopyIcon />
                Copy Fighter Two still prompt
              </button>
            </div>
          </div>

          <div className="ltx-plan">
            <div className="ltx-plan-head">
              <div>
                <p className="ltx-plan-kicker">Step A · Copy from Battle Forge</p>
                <h3>These {ltxPlan.beats.length} beat prompts</h3>
                <p className="note">
                  Use these beats in Grok Video — not the giant section 02 prompt. One beat per clip keeps motion and
                  faces clearer.
                </p>
              </div>
            </div>

            <div className="guide-actions ltx-plan-actions">
              <button
                type="button"
                className="btn primary btn-icon"
                onClick={() => void copyText("Copied all local beats", formatLtxBeatPack(ltxPlan))}
              >
                <CopyIcon />
                Copy all beats
              </button>
              <button type="button" className="btn secondary btn-icon" onClick={downloadBeatPack}>
                <DownloadIcon />
                Download .txt
              </button>
              <button type="button" className="btn secondary btn-icon" onClick={onCopyPrompt} disabled={!hasPrompt}>
                <CopyIcon />
                Copy full battle prompt
              </button>
            </div>

            <p className="ltx-settings">
              Grok starting point:{" "}
              <strong>Imagine Image → face-off → Imagine Video · ~6–10s · 9:16 · Extend / next frame</strong>
            </p>

            <ol className="ltx-beats">
              {ltxPlan.beats.map((beat) => (
                <li key={beat.index} className="ltx-beat">
                  <div className="ltx-beat-top">
                    <strong>
                      Beat {beat.index}/{ltxPlan.beats.length} · {beat.title}
                    </strong>
                    <span>~6–10s in Grok</span>
                  </div>
                  <p>{beat.action}</p>
                  <button
                    type="button"
                    className="btn secondary btn-icon"
                    onClick={() => void copyText(`Copied beat ${beat.index}`, beat.prompt)}
                  >
                    <CopyIcon />
                    Copy beat {beat.index}
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <ol className="guide-steps">
            <li>
              <p className="guide-where">Once</p>
              <h3>Open Grok Imagine</h3>
              <ul className="ltx-checklist">
                <li>
                  Sign in at{" "}
                  <a href="https://grok.com/imagine" target="_blank" rel="noreferrer">
                    grok.com/imagine
                  </a>
                </li>
                <li>Confirm Imagine usage in Settings → Usage (weekly limits reset)</li>
              </ul>
            </li>
            <li>
              <p className="guide-where">Every fight</p>
              <h3>Stills → Video → continue</h3>
              <ul className="ltx-checklist">
                <li>Copy still prompts · make portraits · combine face-off</li>
                <li>Start Video from that face-off · paste Beat 1 · Generate</li>
                <li>Extend or last-frame the next beats toward ~{ltxPlan.targetSeconds}s</li>
              </ul>
            </li>
            <li>
              <p className="guide-where">Finish</p>
              <h3>Download and intercut</h3>
              <ul className="ltx-checklist">
                <li>Save clips in beat order</li>
                <li>Use the next section for Shorts packaging</li>
              </ul>
            </li>
          </ol>

          <div className="guide-actions">
            <a className="btn secondary btn-icon" href="https://grok.com/imagine" target="_blank" rel="noreferrer">
              <ExternalLinkIcon />
              Open Grok Imagine
            </a>
          </div>

          <div className="guide-tips">
            <p>
              <strong>Consistency tip:</strong> Always start Video from a locked still. Text-only Imagine video drifts
              more on faces and costumes.
            </p>
            <p>
              <strong>Watermark:</strong> Grok marks Imagine outputs — plan for that in thumbnails and edits.
            </p>
            <p>
              <strong>Always:</strong> original characters only — no franchise fighters or logoed costumes.
            </p>
          </div>
        </>
      ) : path === "ltx" ? (
        <>
          <p className="ltx-why">
            One workflow, two apps: <strong>Battle Forge</strong> writes the prompts · <strong>LTX Desktop</strong> on
            your RTX 5070 turns them into video. For a <strong>{battle.duration}</strong> fight, start with a short
            Image to Video opener (~{ltxPlan.beatSeconds}s), then use <strong>Extend</strong> to grow it toward ~
            {ltxPlan.targetSeconds}s.
          </p>

          <div className="ltx-consistency">
            <p className="ltx-plan-kicker">Match your LTX Desktop sidebar</p>
            <h3>Image to Video → then Extend</h3>
            <ol className="ltx-checklist ltx-checklist-numbered">
              <li>
                <strong>Lock looks</strong> in the cast panel below (same face/costume text in every beat).
              </li>
              <li>
                <strong>Make portrait stills</strong> for each fighter (copy the still prompts below). Put those image
                files on the PC.
              </li>
              <li>
                In LTX sidebar → <strong>Image to Video</strong>: upload a still as the start frame, paste Beat 1 (motion
                + fight action), set length ~{ltxPlan.beatSeconds}s, Generate. This locks who the fighters are.
              </li>
              <li>
                Then open <strong>Extend</strong> (what you have open now): drop that clip into <strong>Video</strong>,
                write a short continue prompt (e.g. next fight beat / camera move), keep negatives mild, Generate. Extend
                continues the same people from the source video — better for consistency than a fresh text-to-video.
              </li>
              <li>
                Repeat Extend for later beats, or generate Beat 2+ with Image to Video using a clean frame saved from the
                last clip. Prefer <strong>Short</strong> context on 12 GB when Extend offers it.
              </li>
              <li>
                If you see “NAG skipped while LTX API text encoding is active,” that only affects negative prompts —
                generation still works. Optional: Settings → download the <strong>local text encoder</strong> if you want
                negatives to apply.
              </li>
            </ol>
            <div className="guide-actions ltx-plan-actions">
              <button
                type="button"
                className="btn secondary btn-icon"
                onClick={() =>
                  void copyText(
                    "Copied Fighter One portrait prompt",
                    buildPortraitPrompt(battle.name1, battle.look1, battle.style),
                  )
                }
              >
                <CopyIcon />
                Copy Fighter One still prompt
              </button>
              <button
                type="button"
                className="btn secondary btn-icon"
                onClick={() =>
                  void copyText(
                    "Copied Fighter Two portrait prompt",
                    buildPortraitPrompt(battle.name2, battle.look2, battle.style),
                  )
                }
              >
                <CopyIcon />
                Copy Fighter Two still prompt
              </button>
            </div>
          </div>

          <div className="ltx-cast">
            <div className="ltx-plan-head">
              <div>
                <p className="ltx-plan-kicker">Customize before you copy</p>
                <h3>Characters, skills &amp; arena</h3>
                <p className="note">
                  Edit here and the beat prompts update instantly. Keep these looks frozen once you like the stills.
                </p>
              </div>
              <a className="btn secondary btn-icon" href="#name1">
                Jump to full designer
              </a>
            </div>

            <div className="ltx-cast-grid">
              <div className="ltx-cast-card">
                <h4>Fighter One</h4>
                <label htmlFor="ltx-name1">Name</label>
                <input
                  id="ltx-name1"
                  value={battle.name1}
                  maxLength={40}
                  onChange={(event) => patchBattle("name1", event.target.value)}
                />
                <label htmlFor="ltx-look1">Look &amp; silhouette</label>
                <textarea
                  id="ltx-look1"
                  rows={4}
                  value={battle.look1}
                  onChange={(event) => patchBattle("look1", event.target.value)}
                />
                <label htmlFor="ltx-power1">Signature ability</label>
                <textarea
                  id="ltx-power1"
                  rows={2}
                  value={battle.power1}
                  onChange={(event) => patchBattle("power1", event.target.value)}
                />
              </div>

              <div className="ltx-cast-card">
                <h4>Fighter Two</h4>
                <label htmlFor="ltx-name2">Name</label>
                <input
                  id="ltx-name2"
                  value={battle.name2}
                  maxLength={40}
                  onChange={(event) => patchBattle("name2", event.target.value)}
                />
                <label htmlFor="ltx-look2">Look &amp; silhouette</label>
                <textarea
                  id="ltx-look2"
                  rows={4}
                  value={battle.look2}
                  onChange={(event) => patchBattle("look2", event.target.value)}
                />
                <label htmlFor="ltx-power2">Signature ability</label>
                <textarea
                  id="ltx-power2"
                  rows={2}
                  value={battle.power2}
                  onChange={(event) => patchBattle("power2", event.target.value)}
                />
              </div>
            </div>

            <div className="ltx-cast-arena">
              <label htmlFor="ltx-arena">Arena / battlefield</label>
              <textarea
                id="ltx-arena"
                rows={2}
                value={battle.arena}
                onChange={(event) => patchBattle("arena", event.target.value)}
              />
            </div>
          </div>

          <div className="ltx-plan">
            <div className="ltx-plan-head">
              <div>
                <p className="ltx-plan-kicker">Step A · Copy from Battle Forge</p>
                <h3>These {ltxPlan.beats.length} beat prompts</h3>
                <p className="note">
                  Do <strong>not</strong> paste the long prompt from section 02 into LTX. Use these beats instead.
                  Each beat includes your cast, skills, and arena above.
                </p>
              </div>
              <div className="ltx-res" role="group" aria-label="LTX resolution">
                <button
                  type="button"
                  className={`guide-tab${ltxRes === "720p" ? " active" : ""}`}
                  onClick={() => setLtxRes("720p")}
                >
                  720p · faster
                </button>
                <button
                  type="button"
                  className={`guide-tab${ltxRes === "1080p" ? " active" : ""}`}
                  onClick={() => setLtxRes("1080p")}
                >
                  1080p · sharper
                </button>
              </div>
            </div>

            <div className="guide-actions ltx-plan-actions">
              <button
                type="button"
                className="btn primary btn-icon"
                onClick={() => void copyText("Copied all LTX beats", formatLtxBeatPack(ltxPlan))}
              >
                <CopyIcon />
                Copy all beats
              </button>
              <button type="button" className="btn secondary btn-icon" onClick={downloadBeatPack}>
                <DownloadIcon />
                Download .txt
              </button>
            </div>

            <p className="ltx-settings">
              Desktop settings to match: <strong>{ltxPlan.settingsLine}</strong>
            </p>

            <ol className="ltx-beats">
              {ltxPlan.beats.map((beat) => (
                <li key={beat.index} className="ltx-beat">
                  <div className="ltx-beat-top">
                    <strong>
                      Beat {beat.index}/{ltxPlan.beats.length} · {beat.title}
                    </strong>
                    <span>{beat.seconds}s in LTX</span>
                  </div>
                  <p>{beat.action}</p>
                  <button
                    type="button"
                    className="btn secondary btn-icon"
                    onClick={() => void copyText(`Copied beat ${beat.index}`, beat.prompt)}
                  >
                    <CopyIcon />
                    Copy beat {beat.index}
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <ol className="guide-steps">
            <li>
              <p className="guide-where">Once</p>
              <h3>Install LTX Desktop on the RTX 5070 PC</h3>
              <ul className="ltx-checklist">
                <li>
                  Download{" "}
                  <a href="https://github.com/Lightricks/LTX-Desktop/releases" target="_blank" rel="noreferrer">
                    LTX-Desktop-Setup.exe
                  </a>
                </li>
                <li>Sign in to Hugging Face and accept the model license</li>
                <li>
                  Download <strong>LTX-2.5 Fast</strong> (~160 GB free disk helps)
                </li>
                <li>
                  Add a free{" "}
                  <a href="https://console.ltx.io/" target="_blank" rel="noreferrer">
                    LTX API key
                  </a>{" "}
                  in Settings → API Keys
                </li>
              </ul>
            </li>
            <li>
              <p className="guide-where">Every fight</p>
              <h3>Copy prompts → paste in LTX</h3>
              <ul className="ltx-checklist">
                <li>Copy all beats or download the .txt above</li>
                <li>If needed, move the .txt to the PC (AirDrop, USB, shared folder)</li>
                <li>Stills first (portrait prompts above)</li>
                <li>
                  LTX → <strong>Image to Video</strong> · still as start frame · Beat 1 · Generate
                </li>
                <li>
                  Then <strong>Extend</strong> · drop that clip into Video · short continue prompt · Generate (repeat
                  toward ~{ltxPlan.targetSeconds}s)
                </li>
              </ul>
            </li>
            <li>
              <p className="guide-where">Finish</p>
              <h3>Export</h3>
              <ul className="ltx-checklist">
                <li>Trim joins if you made separate clips · export ~{ltxPlan.targetSeconds}s</li>
                <li>Use the next section for Shorts packaging</li>
              </ul>
            </li>
          </ol>

          <div className="guide-actions">
            <a
              className="btn secondary btn-icon"
              href="https://github.com/Lightricks/LTX-Desktop/releases"
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLinkIcon />
              Download LTX Desktop
            </a>
          </div>

          <div className="guide-tips">
            <p>
              <strong>Consistency tip:</strong> Your screenshot’s <strong>Extend</strong> tool is ideal after a good
              opener — it continues the same characters from the source clip. Start with <strong>Image to Video</strong>,
              then Extend; plain Text to Video drifts more.
            </p>
            <p>
              <strong>Remember:</strong> Battle Forge writes prompts; LTX Desktop renders. Use the beat pack — not the
              long section 02 prompt.
            </p>
            <p>
              <strong>Always:</strong> original characters only — no franchise fighters or logoed costumes.
            </p>
          </div>
        </>
      ) : (
        <>
          <p className="ltx-why">
            One workflow, two apps: <strong>Battle Forge</strong> writes the prompts · <strong>ComfyUI</strong> on your
            RTX 5070 (12 GB) turns them into video. Use a Wan 2.2 <strong>Image to Video</strong> template, load a
            face-off as the start frame, paste one beat at a time, then continue from the last frame toward ~
            {ltxPlan.targetSeconds}s.
          </p>

          <div className="ltx-consistency">
            <p className="ltx-plan-kicker">Match ComfyUI templates</p>
            <h3>Image to Video → then continue from last frame</h3>
            <ol className="ltx-checklist">
              <li>
                <strong>Lock looks</strong> with the still prompts below. Combine both fighters into one face-off image.
              </li>
              <li>
                In ComfyUI: <strong>Workflow → Browse Templates → Video</strong> · search{" "}
                <strong>image to video</strong>. On 12 GB start with <strong>Wan 2.2 TI2V 5B</strong> (lighter). Step up
                to <strong>Wan 2.2 14B I2V</strong> (fp8) only if VRAM allows at a lower size.
              </li>
              <li>
                Connect / upload the face-off into <strong>start_image</strong> (Load Image → Wan Image to Video node).
                Paste Beat 1 as the motion prompt. First clips ~4–5s (e.g. 81–121 frames @ 16–24 fps).
              </li>
              <li>
                For Beat 2+: save a clean last frame from the previous clip and use it as the next{" "}
                <strong>start_image</strong> (Comfy’s version of Extend). Optional: First-Last Frame templates if you
                want a planned end pose.
              </li>
              <li>
                Prefer 9:16 (~704×1280) for Shorts or 16:9 (~1280×704). Drop resolution before length if you hit VRAM
                limits.
              </li>
            </ol>
            <div className="guide-actions ltx-plan-actions">
              <button
                type="button"
                className="btn secondary btn-icon"
                onClick={() =>
                  void copyText(
                    "Copied Fighter One portrait prompt",
                    buildPortraitPrompt(battle.name1, battle.look1, battle.style),
                  )
                }
              >
                <CopyIcon />
                Copy Fighter One still prompt
              </button>
              <button
                type="button"
                className="btn secondary btn-icon"
                onClick={() =>
                  void copyText(
                    "Copied Fighter Two portrait prompt",
                    buildPortraitPrompt(battle.name2, battle.look2, battle.style),
                  )
                }
              >
                <CopyIcon />
                Copy Fighter Two still prompt
              </button>
            </div>
          </div>

          <div className="ltx-plan">
            <div className="ltx-plan-head">
              <div>
                <p className="ltx-plan-kicker">Step A · Copy from Battle Forge</p>
                <h3>These {ltxPlan.beats.length} beat prompts</h3>
                <p className="note">
                  Same beat pack as LTX. Do <strong>not</strong> paste the long section 02 prompt into ComfyUI — one
                  beat per run. In Comfy, aim ~5s per clip even if a beat lists ~{ltxPlan.beatSeconds}s; stitch / continue
                  to reach ~{ltxPlan.targetSeconds}s.
                </p>
              </div>
            </div>

            <div className="guide-actions ltx-plan-actions">
              <button
                type="button"
                className="btn primary btn-icon"
                onClick={() => void copyText("Copied all local beats", formatLtxBeatPack(ltxPlan))}
              >
                <CopyIcon />
                Copy all beats
              </button>
              <button type="button" className="btn secondary btn-icon" onClick={downloadBeatPack}>
                <DownloadIcon />
                Download .txt
              </button>
            </div>

            <p className="ltx-settings">
              Comfy starting point:{" "}
              <strong>
                Wan 2.2 I2V · face-off start_image · ~5s / run · 9:16 or 16:9 · continue via last frame
              </strong>
            </p>

            <ol className="ltx-beats">
              {ltxPlan.beats.map((beat) => (
                <li key={beat.index} className="ltx-beat">
                  <div className="ltx-beat-top">
                    <strong>
                      Beat {beat.index}/{ltxPlan.beats.length} · {beat.title}
                    </strong>
                    <span>~5s in Comfy</span>
                  </div>
                  <p>{beat.action}</p>
                  <button
                    type="button"
                    className="btn secondary btn-icon"
                    onClick={() => void copyText(`Copied beat ${beat.index}`, beat.prompt)}
                  >
                    <CopyIcon />
                    Copy beat {beat.index}
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <ol className="guide-steps">
            <li>
              <p className="guide-where">Once</p>
              <h3>Install ComfyUI on the RTX 5070 PC</h3>
              <ul className="ltx-checklist">
                <li>
                  Install{" "}
                  <a href="https://github.com/comfyanonymous/ComfyUI" target="_blank" rel="noreferrer">
                    ComfyUI
                  </a>{" "}
                  (Windows portable or desktop build is fine)
                </li>
                <li>
                  Open <strong>Workflow → Browse Templates → Video</strong> and load an Image to Video graph
                </li>
                <li>Let Comfy download missing Wan 2.2 models (or place them in the folders it lists)</li>
                <li>
                  Read the official Wan guide:{" "}
                  <a href="https://docs.comfy.org/tutorials/video/wan/wan2_2" target="_blank" rel="noreferrer">
                    docs.comfy.org · Wan 2.2
                  </a>
                </li>
              </ul>
            </li>
            <li>
              <p className="guide-where">Every fight</p>
              <h3>Copy prompts → run in Comfy</h3>
              <ul className="ltx-checklist">
                <li>Copy beats or download the .txt above</li>
                <li>Stills → combined face-off → Load Image / start_image</li>
                <li>Paste Beat 1 · short length · Queue Prompt</li>
                <li>Export last frame → next start_image · paste next beat · repeat</li>
              </ul>
            </li>
            <li>
              <p className="guide-where">Finish</p>
              <h3>Stitch and cut</h3>
              <ul className="ltx-checklist">
                <li>Join clips in beat order · export ~{ltxPlan.targetSeconds}s</li>
                <li>Use the next section for Shorts packaging</li>
              </ul>
            </li>
          </ol>

          <div className="guide-actions">
            <a
              className="btn secondary btn-icon"
              href="https://github.com/comfyanonymous/ComfyUI"
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLinkIcon />
              Open ComfyUI repo
            </a>
            <a
              className="btn secondary btn-icon"
              href="https://docs.comfy.org/tutorials/video/wan/wan2_2"
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLinkIcon />
              Wan 2.2 docs
            </a>
          </div>

          <div className="guide-tips">
            <p>
              <strong>Consistency tip:</strong> Always I2V from a locked start frame. Text-only video drifts faces.
              Continuing from the previous last frame is how you “Extend” in ComfyUI.
            </p>
            <p>
              <strong>VRAM tip:</strong> On a 12 GB 5070, shrink resolution before you add frames. 5B TI2V is the safe
              default; 14B needs fp8 and smaller latents.
            </p>
            <p>
              <strong>Always:</strong> original characters only — no franchise fighters or logoed costumes.
            </p>
          </div>
        </>
      )}
    </section>
  );
}
