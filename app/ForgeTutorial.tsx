"use client";

import { useState } from "react";
import { CopyIcon, ExternalLinkIcon } from "./icons";

type Path = "kling" | "flow";

export function ForgeTutorial({
  onCopyPrompt,
  hasPrompt,
}: {
  onCopyPrompt: () => void;
  hasPrompt: boolean;
}) {
  const [path, setPath] = useState<Path>("kling");

  return (
    <section className="card guide-card" aria-labelledby="guide-title">
      <div className="cardhead" id="guide-title">
        04 / HOW TO MAKE THE VIDEO
      </div>

      <p className="guide-lead">
        Copy the prompt above, then follow one path. <strong>Kling</strong> is best for fights.{" "}
        <strong>Google Flow</strong> is best for short, easy clips.
      </p>

      <div className="guide-tabs" role="tablist" aria-label="Video tool">
        <button
          type="button"
          role="tab"
          aria-selected={path === "kling"}
          className={`guide-tab${path === "kling" ? " active" : ""}`}
          onClick={() => setPath("kling")}
        >
          Kling · best for fights
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={path === "flow"}
          className={`guide-tab${path === "flow" ? " active" : ""}`}
          onClick={() => setPath("flow")}
        >
          Google Flow · easy short clips
        </button>
      </div>

      <div className="guide-actions">
        <button type="button" className="btn primary btn-icon" onClick={onCopyPrompt} disabled={!hasPrompt}>
          <CopyIcon />
          Copy battle prompt
        </button>
        {path === "kling" ? (
          <a className="btn secondary btn-icon" href="https://kling.ai" target="_blank" rel="noreferrer">
            <ExternalLinkIcon />
            Open Kling
          </a>
        ) : (
          <a className="btn secondary btn-icon" href="https://flow.google.com/" target="_blank" rel="noreferrer">
            <ExternalLinkIcon />
            Open Google Flow
          </a>
        )}
      </div>

      {path === "kling" ? (
        <ol className="guide-steps">
          <li>
            <h3>Start a video</h3>
            <p>
              In <a href="https://kling.ai" target="_blank" rel="noreferrer">Kling</a>, choose{" "}
              <strong>Video</strong>. Prefer <strong>Kling 4.0</strong> when you can. Use 1080p for the final take, 720p
              while drafting.
            </p>
          </li>
          <li>
            <h3>Paste the Battle Forge prompt</h3>
            <p>
              Click <strong>Copy battle prompt</strong>, paste it into Kling, then set the length closest to your clip
              choice (15s, 30s, 45s, or 60s).
            </p>
          </li>
          <li>
            <h3>Lock the characters (optional but better)</h3>
            <p>
              If Kling lets you add image references, generate a still of each fighter first, then attach those images so
              faces and costumes stay consistent.
            </p>
          </li>
          <li>
            <h3>Generate a few takes</h3>
            <p>
              Make 2–4 versions. Keep the take where both fighters stay distinct and the hits read clearly. Discard
              melted limbs or swapped outfits.
            </p>
          </li>
          <li>
            <h3>If the long clip fails</h3>
            <p>
              Split the fight into three shorter generations: opening stare-down, mid exchange, and the charged finisher. Cut them together
              later.
            </p>
          </li>
          <li>
            <h3>Export, then optimize</h3>
            <p>
              Download the best take. Next section walks you through Shorts packaging, private preview, and the first
              Public publish before you use the posting kit.
            </p>
          </li>
        </ol>
      ) : (
        <ol className="guide-steps">
          <li>
            <h3>Open Flow</h3>
            <p>
              Use Chrome or Edge, age 18+. Open{" "}
              <a href="https://flow.google.com/" target="_blank" rel="noreferrer">
                Google Flow
              </a>{" "}
              and start a project named after your battle.
            </p>
          </li>
          <li>
            <h3>Make face stills first</h3>
            <p>
              Switch to <strong>Image</strong>. Generate one clear portrait for Fighter One and one for Fighter Two from
              their look lines. Download both.
            </p>
          </li>
          <li>
            <h3>Switch to Video</h3>
            <p>
              Choose the strongest video model available. Prefer <strong>Veo</strong> when offered. Use about{" "}
              <strong>8 seconds</strong>, 9:16 for Shorts or 16:9 for wide YouTube, highest quality, one output.
            </p>
          </li>
          <li>
            <h3>Paste a shorter slice of the prompt</h3>
            <p>
              Flow works best in short shots. Copy the Battle Forge prompt, then generate three clips: the opening pause,
              the middle exchange, and the finisher. Add the portraits as ingredients each time.
            </p>
          </li>
          <li>
            <h3>Keep faces consistent</h3>
            <p>
              After clip 1, save a clean frame of each face and reuse those frames as ingredients for clips 2 and 3.
            </p>
          </li>
          <li>
            <h3>Assemble in Scenebuilder</h3>
            <p>
              Open <strong>Scenebuilder</strong>, drop clips in order, trim the heads and tails, preview, then download
              the scene. Use the next section to optimize before publishing, then the posting kit for titles and captions.
            </p>
          </li>
        </ol>
      )}

      <div className="guide-tips">
        <p>
          <strong>Credits tip · Kling:</strong> longer clips cost more. Draft at 720p, then spend credits on one clean
          1080p take.
        </p>
        <p>
          <strong>Credits tip · Flow:</strong> free accounts get a small daily credit allotment. Veo Lite uses fewer
          credits than Quality. One request may spend credits for each output.
        </p>
        <p>
          <strong>Always:</strong> original characters only. Do not ask the model for franchise fighters, actors, or
          logoed costumes.
        </p>
      </div>
    </section>
  );
}
