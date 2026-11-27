export type Piece = string | { label: string; href: string };

export type GuideLine = { say?: boolean; pieces: Piece[] };

export type Guide = {
  intro: GuideLine[];
  steps: { title: string; lines: GuideLine[] }[];
};

const chatgpt = { label: "ChatGPT", href: "https://chatgpt.com" };
const flow = { label: "Google Flow", href: "https://flow.google.com/" };
const studio = { label: "YouTube Studio", href: "https://studio.youtube.com" };
const facebook = { label: "Facebook", href: "https://www.facebook.com/reels/create" };
const instagram = { label: "Instagram", href: "https://www.instagram.com/" };
const tiktok = { label: "TikTok Studio", href: "https://www.tiktok.com/tiktokstudio/upload" };

function text(value: string): GuideLine {
  return { pieces: [value] };
}

export function filmGuide(title: string): Guide {
  return {
    intro: [
      text(`The film is “${title}”. Each step below has its own prompt. Copy that prompt into the tool for that step.`),
      text("Make four clips of about 8 seconds, then post that one file."),
      text("Use 9:16 for YouTube Shorts, Facebook Reels, Instagram Reels, and TikTok. Use 16:9 only for a wide YouTube video."),
    ],
    steps: [
      {
        title: "ChatGPT",
        lines: [
          text("Optional. Many ChatGPT chats cannot make images. If the reply says the image tool is unavailable, skip this step. Do not confirm any CLI, API key, or paid image fallback."),
          { pieces: ["If your chat can create images, open ", chatgpt, ", start a new chat, and paste the prompt below."] },
          text("If pictures appear, download the group still and each portrait. If not, make every still in Google Flow."),
        ],
      },
      {
        title: "Google Flow",
        lines: [
          { pieces: ["Use a Google account, age 18 or older, in Chrome or Edge. Open ", flow, " and start a project named with this title."] },
          text("A free account gets a small daily credit allotment. Each generation spends credits, so keep the take that looks right."),
          text("Stills first. Switch the prompt box to Image and pick the strongest image model. Paste each portrait prompt below, generate one face at a time, and download them. Then paste the cover prompt, add those portraits as ingredients, match 9:16 or 16:9, and download the cover. No words on it."),
          text("Then switch to Video. Pick the highest-quality video model available. Prefer Veo when it is offered. Use the same settings every time: the length closest to 8 seconds, 9:16 or 16:9, highest output quality, the same model, and one output. Leave Agent off."),
          text("Paste Clip 1 below. Add the portraits as Video Ingredients. If a face, hand, or the room is wrong, generate again before you continue. Download the clip and save one clear frame of each face."),
          text("For clips 2, 3, and 4, start a new generation. Add the face frames from clip 1 as ingredients, then paste that clip’s prompt."),
        ],
      },
      {
        title: "Cut",
        lines: [
          text("In Google Flow, open Scenebuilder. Add the downloads in order: 1, 2, 3, 4. Trim the head and tail of each clip. Preview, then download the scene."),
          text("Or cut them in any editor in that same order. Use a dissolve of about one second. Keep quiet room sound under the whole film. Bring music in only near the end of clip 3 and let it last through clip 4."),
          text("Export one file, about 32 seconds plus the dissolves."),
        ],
      },
      {
        title: "YouTube",
        lines: [
          text("Copy the post below. The first line is the title. Everything under it is the description."),
          { pieces: ["Open ", studio, " and choose Create, then Upload videos. Select the exported file."] },
          text("Paste the first line into Title and the rest into Description. Upload the cover. YouTube may ask you to verify your phone before a custom cover is allowed."),
          text("A 9:16 film of about half a minute can stay a Short. A 16:9 film posts as a normal video. These are story films, not videos made for kids, unless you decide otherwise."),
          text("When YouTube asks if the video uses realistic altered or synthetic content, answer yes. Choose Public and publish."),
        ],
      },
      {
        title: "Facebook",
        lines: [
          { pieces: ["Use the same file. Open ", facebook, ", or in the app tap Create and choose Reel."] },
          text("Upload the file. Use the cover still as the thumbnail. Paste the caption below."),
          text("If Facebook asks whether the video was made or edited with AI, answer yes."),
        ],
      },
      {
        title: "Instagram",
        lines: [
          { pieces: ["Use the same 9:16 file. Open ", instagram, " and create a Reel, or in the app tap plus, choose Reel, and upload it."] },
          text("Set the cover to the still you made. Paste the caption below. If Instagram asks you to label AI content, turn that label on."),
        ],
      },
      {
        title: "TikTok",
        lines: [
          { pieces: ["Use the same 9:16 file. Upload it in the TikTok app, or at ", tiktok, "."] },
          text("Use the still as the cover and paste the caption below. On any other site, upload that same file and say the picture was generated when the site asks."),
        ],
      },
    ],
  };
}

function pieceText(piece: Piece): string {
  return typeof piece === "string" ? piece : `${piece.label} (${piece.href})`;
}

function lineText(line: GuideLine): string {
  return line.pieces.map(pieceText).join("");
}

export function filmSteps(title: string): string {
  const guide = filmGuide(title);
  return [
    "HOW TO MAKE AND POST THIS FILM",
    "",
    ...guide.intro.map(lineText),
    "",
    ...guide.steps.flatMap((step, index) => [
      `${index + 1}. ${step.title.toUpperCase()}`,
      ...step.lines.map(lineText),
      "",
    ]),
  ]
    .join("\n")
    .trim();
}
