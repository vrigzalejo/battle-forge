"use client";

import { buildFaceoffPrompt, buildPortraitPrompt } from "@/lib/forge-ltx";
import { CopyIcon, ExternalLinkIcon } from "./icons";

type GuideBattle = {
  name1: string;
  look1: string;
  name2: string;
  look2: string;
  arena: string;
  style: string;
  filmMinutes: 2 | 5 | 10;
};

function StepImage({ src, alt, portrait = false }: { src: string; alt: string; portrait?: boolean }) {
  return (
    <figure className={portrait ? "step-figure portrait" : "step-figure"}>
      <img src={`${src}?v=anime`} alt={alt} />
      <figcaption>Example</figcaption>
    </figure>
  );
}

export function CharacterVideoGuide({
  battle,
  onCopied,
}: {
  battle: GuideBattle;
  onCopied: (message: string) => void;
}) {
  const nameA = battle.name1.trim() || "Fighter One";
  const nameB = battle.name2.trim() || "Fighter Two";
  const one = buildPortraitPrompt(battle.name1, battle.look1, battle.style);
  const two = buildPortraitPrompt(battle.name2, battle.look2, battle.style);
  const faceoff = buildFaceoffPrompt(battle);

  async function copyText(label: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      onCopied(label);
    } catch {
      onCopied("Could not copy");
    }
  }

  return (
    <section className="card guide-card" id="character-video" aria-labelledby="character-video-title">
      <div className="cardhead" id="character-video-title">
        HOW TO MAKE THIS FILM
      </div>
      <p className="guide-lead">
        Nine steps, in order. Finish one before you start the next. Steps 5–7 are ComfyUI on a 12 GB RTX 5070. The
        pictures are anime, and they follow one example pair so you can see what each step should look like. Your own{" "}
        {nameA} and {nameB} replace them.
      </p>

      <ol className="guide-steps">
        <li>
          <h3>Write the fighters and the story</h3>
          <StepImage src="/tutorial/step-01-write.jpg" alt="Two character sheets and a battlefield sketch on a desk" />
          <p>
            At the top of the page, fill both names, both looks, both abilities, and the battlefield. Then fill why
            they fight, what they were to each other, what each one wants said, the turn, and the last line. Set the
            film length to {battle.filmMinutes} minutes, or change it.
          </p>
          <p className="step-done">Done when both fighters and the story fields are filled. The story film under them updates on its own.</p>
        </li>
        <li>
          <h3>Make {nameA}&apos;s portrait</h3>
          <StepImage src="/tutorial/step-02-portrait.jpg" alt="Example portrait of one fighter, face and costume clear" portrait />
          <p>
            In ComfyUI, search Templates for <strong>FLUX 3 Image Klein Distilled: Text to Image</strong>. Paste this
            prompt and queue. Download the picture. If the face, hair, or costume is wrong, generate it again.
          </p>
          <ul className="ltx-checklist">
            <li>
              The template downloads <strong>flux3-image-klein-int8-convrot</strong>,{" "}
              <strong>qwen3vl_4b_int8_convrot</strong>, and <strong>flux2-vae</strong>. On a 12 GB card, leave that int8
              checkpoint in place.
            </li>
            <li>
              Turn <strong>enable_prompt_upsampler</strong> off, so Klein uses this prompt as written. Keep 16 steps and
              CFG 1. Set the frame to a tall portrait.
            </li>
          </ul>
          <div className="guide-actions">
            <button type="button" className="btn secondary btn-icon" onClick={() => void copyText(`Copied ${nameA} portrait prompt`, one)}>
              <CopyIcon />
              Copy {nameA} portrait
            </button>
          </div>
          <p className="step-done">Done when you have one image of {nameA} alone, and it matches the look you wrote.</p>
        </li>
        <li>
          <h3>Make {nameB}&apos;s portrait</h3>
          <StepImage src="/tutorial/step-03-portrait.jpg" alt="Example portrait of the second fighter, face and costume clear" portrait />
          <p>
            Stay on FLUX 3 Image Klein. Start a new image, paste the second prompt, and queue again. Download that picture too.
            These two files are the faces every later clip has to match.
          </p>
          <div className="guide-actions">
            <button type="button" className="btn secondary btn-icon" onClick={() => void copyText(`Copied ${nameB} portrait prompt`, two)}>
              <CopyIcon />
              Copy {nameB} portrait
            </button>
          </div>
          <p className="step-done">Done when you have two image files, one per fighter.</p>
        </li>
        <li>
          <h3>Make the face-off</h3>
          <StepImage src="/tutorial/step-04-faceoff.jpg" alt="Both example fighters facing each other in the arena" />
          <p>
            Stay in the same Klein family. Search Templates for{" "}
            <strong>FLUX 3 Image Klein Distilled: Image Edit</strong>. It reads both portraits and paints them into one
            still. That still is frame one of the film.
          </p>
          <ul className="ltx-checklist">
            <li>
              The template starts with one <strong>Load Image</strong>. Upload {nameA} there. That wire is already{" "}
              <strong>&lt;ref_image_0&gt;</strong>.
            </li>
            <li>
              Double-click the canvas, add a second <strong>Load Image</strong>, and upload {nameB}. On{" "}
              <strong>Set Reference Multi Latent</strong>, click <strong>+</strong> on <strong>images</strong> if only
              one slot is showing, then drag the new node&apos;s <strong>IMAGE</strong> output into that second slot.
              That portrait is <strong>&lt;ref_image_1&gt;</strong>.
            </li>
            <li>
              Paste the face-off prompt into <strong>FLUX 3 Image Layout Prompt</strong>. Set the prompt switch so the
              upsampler leaves that text alone. Keep 16 steps and CFG 1.
            </li>
            <li>The edit template uses the same int8 Klein checkpoint as the portraits.</li>
          </ul>
          <div className="guide-actions">
            <button type="button" className="btn secondary btn-icon" onClick={() => void copyText("Copied face-off prompt", faceoff)}>
              <CopyIcon />
              Copy face-off
            </button>
            <a
              className="btn secondary btn-icon"
              href="https://docs.comfy.org/tutorials/flux/flux-3-klein"
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLinkIcon />
              FLUX 3 Klein docs
            </a>
          </div>
          <p className="step-done">
            Done when one picture shows both faces, still matching the two portraits. Save that file. Step 6 loads it
            into Wan.
          </p>
        </li>
        <li>
          <h3>Open ComfyUI and load the video template</h3>
          <StepImage src="/tutorial/step-05-tool.jpg" alt="One laptop open on a video workspace, the others closed" />
          <p>
            Install{" "}
            <a href="https://github.com/comfyanonymous/ComfyUI" target="_blank" rel="noreferrer">
              ComfyUI
            </a>{" "}
            on the RTX 5070 PC. Open <strong>Workflow → Browse Templates → Video</strong> and load{" "}
            <strong>Wan 2.2 14B I2V</strong>. Use that same template for every clip.
          </p>
          <div className="ltx-consistency">
            <p className="ltx-plan-kicker">RTX 5070 · 12 GB</p>
            <p className="ltx-settings">
              Wan 2.2 14B I2V · fp8 high-noise + fp8 low-noise · 4-step LightX2V on · CFG 1 · 832×480 or 480×832 · 81
              frames
            </p>
          </div>
          <ul className="ltx-checklist">
            <li>Run the template once so Comfy can download the models: high-noise fp8, low-noise fp8, umt5 fp8, and the wan 2.1 VAE.</li>
            <li>Turn the 4-step LightX2V option on and set CFG to 1. Keep the negative prompt the template already has.</li>
            <li>
              Use 832×480 for a wide film, or 480×832 for Shorts. That job sits around 8–9 GB. The highest size this
              card finishes is 1024×576, about 10 GB. 720p and 1080p run out of memory.
            </li>
            <li>
              MiniMax H3&apos;s downloadable checkpoint is built for a 24 GB card. Its cloud template bills each second
              and leaves this GPU idle. This film stays on Wan.
            </li>
            <li>
              The map of this template is on{" "}
              <a href="https://docs.comfy.org/tutorials/video/wan/wan2_2" target="_blank" rel="noreferrer">
                docs.comfy.org · Wan 2.2
              </a>
              .
            </li>
          </ul>
          <p className="step-done">Done when Wan 2.2 14B I2V is open and the models have finished downloading.</p>
        </li>
        <li>
          <h3>Generate clip 1 from the face-off</h3>
          <StepImage src="/tutorial/step-06-clip.jpg" alt="The face-off beginning to move, with auras just starting" />
          <p>
            Stay on that template. Put the face-off in the <strong>Load Image</strong> node. That picture is frame one.
          </p>
          <ul className="ltx-checklist">
            <li>Set the size to 832×480 or 480×832, and the length to 81 frames, about 5 seconds. Frame counts are 49, 81, or 121.</li>
            <li>In the story film above, open Act 1 and copy clip 1. Paste it into the positive prompt. That clip is 15 seconds of story, so queue it three times and chain the last clear frame. Each Wan run is about 5 seconds.</li>
            <li>Press Queue Prompt. The first run after launch is the slow one, while the models load into memory.</li>
          </ul>
          <p className="step-done">Done when the video starts on the face-off and both faces still match the portraits. Generate clip 1 again if a face drifts.</p>
        </li>
        <li>
          <h3>Chain the rest of the clips</h3>
          <StepImage
            src="/tutorial/step-07-clips.jpg"
            alt="Four frames in order: the stare, the clash, the arena breaking, and one fighter left"
          />
          <ul className="ltx-checklist">
            <li>Save the last frame where both faces are still right. If the ending melts, use an earlier clean frame.</li>
            <li>Load that picture into Load Image, paste the next story clip, and queue again. Keep the same size.</li>
            <li>Finish Act 1 and watch it, then open Act 2. One clip per run, in number order.</li>
            <li>If a run runs out of memory, set the length to 49 frames and try the same image again. If it still fails, switch to the Wan 2.2 5B template and keep this same start-image chain.</li>
          </ul>
          <p className="step-done">Done when you have the clips in number order. A Grok file is 15 seconds. A Wan file is about 5 seconds, and one story clip is three of those files. One generation is one file.</p>
        </li>
        <li>
          <h3>Cut the files into one film</h3>
          <StepImage src="/tutorial/step-08-edit.jpg" alt="An editing timeline with the fight frames placed in order" />
          <p>
            Put the downloads in clip order. Trim the head and tail of each. Use a dissolve of about one second. Keep
            room tone under the whole film. Bring music in at Act 4 and let it play through the last pose.
          </p>
          <p className="step-done">Done when it plays as one video of about {battle.filmMinutes} minutes, ending on one fighter in the poster pose.</p>
        </li>
        <li>
          <h3>Add any line the tool mumbled</h3>
          <StepImage src="/tutorial/step-09-line.jpg" alt="One fighter speaking while the other listens, with no captions on the picture" />
          <p>
            Each clip card shows the spoken line, such as {nameA}: “…” . If you can hear that line, leave the clip. If
            the tool garbled it, keep the picture and add that exact line in the editor.
          </p>
          <p className="step-done">Done when every speaking clip has its one line, and the film is ready to post.</p>
        </li>
      </ol>
    </section>
  );
}
