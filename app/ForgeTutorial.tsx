"use client";

import { useMemo, useState } from "react";
import {
  buildLtxBeatPlan,
  buildPortraitPrompt,
  buildPoseSheet,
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
        WHERE TO CLICK IN YOUR APP
      </div>

      <p className="guide-lead">
        The nine steps above are the whole job. This section does not start a new film. Open your app and use it for
        those same steps: portraits, face-off, then one clip at a time.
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
              <h3>Steps 2–4 · stills</h3>
              <p>In Kling, generate each portrait, then the face-off. Download all three before you open Video.</p>
            </li>
            <li>
              <h3>Step 6 · clip 1</h3>
              <p>
                Open <strong>Video</strong>. Prefer Kling 4.0. Attach the portraits, paste clip 1 from the story film,
                and set the length to 15 seconds, or the longest that tool offers. Draft at 720p. Keep a 1080p take when the faces match.
              </p>
            </li>
            <li>
              <h3>Step 7 · the rest of the clips</h3>
              <p>New generation for each next clip. Attach the same portraits. Paste only that clip&apos;s prompt.</p>
            </li>
            <li>
              <h3>Step 8 · download and cut</h3>
              <p>Save the takes in clip order, then cut them in your editor. The next section is for posting.</p>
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
              <h3>Steps 2–4 · stills</h3>
              <p>
                In Chrome or Edge, open a project at flow.google.com. Switch the prompt box to <strong>Image</strong>.
                Generate the two portraits, then the face-off. Download all three.
              </p>
            </li>
            <li>
              <h3>Step 6 · clip 1</h3>
              <p>
                Switch to <strong>Video</strong>. Prefer Veo. Add the portraits as ingredients, paste clip 1, and set the
                length to 15 seconds, or the longest that tool offers. Use 9:16 or 16:9.
              </p>
            </li>
            <li>
              <h3>Step 7 · the rest of the clips</h3>
              <p>A new video generation for each next clip. Add the same portraits, then that clip&apos;s prompt.</p>
            </li>
            <li>
              <h3>Step 8 · Scenebuilder</h3>
              <p>Add the downloads in clip order, trim, and download the scene. The next section is for posting.</p>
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
            Grok stays consistent when each new clip starts on the previous clip&apos;s last frame, and the same locked
            stills are attached again as references. A 15-second story clip is two or three generations of about 6
            seconds. One 15-second pass is where the faces and the place drift.
          </p>

          <div className="ltx-consistency">
            <p className="ltx-plan-kicker">Match Grok Imagine</p>
            <h3>Last frame in, same stills every time</h3>
            <ol className="ltx-checklist">
              <li>
                Open{" "}
                <a href="https://grok.com/imagine" target="_blank" rel="noreferrer">
                  grok.com/imagine
                </a>
                . Make the two portraits and the face-off first.
              </li>
              <li>
                From each portrait, generate three more stills: a face close-up, a three-quarter view, and a full-body
                action pose. Keep only the ones that match the original face and costume. Copy the pose prompts below.
              </li>
              <li>
                <strong>Every generation:</strong> put the previous clip&apos;s last clear frame in the first-frame
                slot. Clip 1 uses the face-off there. Attach the portraits, the extra poses, and the face-off in{" "}
                <strong>reference images</strong>, same order every time.
              </li>
              <li>
                If Imagine shows <strong>keyframes</strong>, pin a start still, a mid-action still, and an end still.
                The video has to land on those pictures.
              </li>
              <li>
                Set the length to <strong>6 seconds</strong>. Paste one story-film clip. Save the last frame where both
                faces still match, and feed that frame in as the next first frame. Stitch the pieces in order.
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
              <button
                type="button"
                className="btn secondary btn-icon"
                onClick={() =>
                  void copyText(
                    "Copied pose stills",
                    `${buildPoseSheet(battle.name1, battle.look1, battle.style)}\n\n${buildPoseSheet(battle.name2, battle.look2, battle.style)}`,
                  )
                }
              >
                <CopyIcon />
                Copy pose stills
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
              <strong>6s pieces · last frame becomes the next first frame · same reference stills on every piece</strong>
            </p>

            <ol className="ltx-beats">
              {ltxPlan.beats.map((beat) => (
                <li key={beat.index} className="ltx-beat">
                  <div className="ltx-beat-top">
                    <strong>
                      Beat {beat.index}/{ltxPlan.beats.length} · {beat.title}
                    </strong>
                    <span>6s in Grok</span>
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
              <h3>Chain the short pieces</h3>
              <ul className="ltx-checklist">
                <li>Make the portraits, three matching poses each, and the face-off.</li>
                <li>Clip 1: face-off as the first frame, all stills as references, 6 seconds, paste story clip 1.</li>
                <li>
                  Next piece: that clip&apos;s last good frame becomes the first frame. Attach the same stills again.
                  If the faces already drifted, discard the frame and start from the face-off.
                </li>
                <li>When Imagine offers keyframes, pin a start, a middle, and an end still for that piece.</li>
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
              <strong>Consistency tip:</strong> The last frame locks the pose, the light, and the place. The portrait set
              locks who they are. Use both on every piece. The copied prompts already say the face, hair, costume, and
              silhouette stay exact.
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
            Follow the nine steps above. In LTX Desktop, steps 2–4 are the stills, step 6 is <strong>Image to Video</strong>{" "}
            from the face-off, and step 7 is <strong>Extend</strong>. The install list and the beat list below are extra
            help. Use the story-film clips, not the short beats, for the long film.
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
            Portraits are step 2, on <strong>FLUX 3 Image Klein Distilled</strong>. The face-off still is step 4, on{" "}
            <strong>FLUX 3 Image Klein Distilled: Image Edit</strong>, with both portraits connected. The video clicks are steps 5–7:{" "}
            <strong>Wan 2.2 14B I2V</strong>, the face-off in <strong>Load Image</strong> for clip 1, then each later
            clip from the last clear frame.
          </p>

          <div className="ltx-consistency">
            <p className="ltx-plan-kicker">RTX 5070 · 12 GB</p>
            <h3>Same settings on every clip</h3>
            <p className="ltx-settings">
              Wan 2.2 14B I2V · fp8 high-noise + fp8 low-noise · 4-step LightX2V on · CFG 1 · 832×480 or 480×832 · 81
              frames
            </p>
          </div>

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
              Wan 2.2 14B I2V docs
            </a>
          </div>

          <div className="guide-tips">
            <p>
              <strong>Why this workflow:</strong> image-to-video keeps the face-off as frame one. Text-only video redraws
              the fighters. The 14B pair is the sharp one that still runs on 12 GB at 480p.
            </p>
            <p>
              <strong>Prompt:</strong> paste one story-film clip. Leave the long prompt in section 02 out of ComfyUI.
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
