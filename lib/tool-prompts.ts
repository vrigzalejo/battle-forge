import type { DramaKit } from "./drama";

export type ToolPrompts = {
  still: string;
  portraits: { label: string; prompt: string }[];
  clips: { label: string; prompt: string }[];
  cover: string;
  youtube: string;
  caption: string;
};

function castBlock(kit: DramaKit): string {
  return kit.cast
    .map((person) => [person.name, [person.look, person.posture, person.voice, person.relationship].filter(Boolean).join(" ")].join("\n"))
    .join("\n\n");
}

const qualityGate =
  "Ultra high-quality photoreal cinema. Prefer the highest-quality model available. Sharp faces, natural skin texture, detailed fabric, stable anatomy, no plastic skin, no cartoon, no anime, no low resolution.";

function clipBlock(kit: DramaKit, index: number): string {
  const scene = kit.scenes[index];
  return [
    qualityGate,
    "In Google Flow, choose Video and the best video model on your plan. Prefer Veo when it is offered. Highest output quality. About 8 seconds. One continuous shot.",
    "",
    kit.visual,
    "",
    kit.continuity,
    "",
    castBlock(kit),
    "",
    `${scene.label} — ${scene.title}`,
    `Characters: ${scene.characters.join(", ")}.`,
    `Location: ${scene.location}.`,
    `Shot: ${scene.shot}`,
    `Action: ${scene.action}`,
    `Performance: ${scene.performance}`,
    `Audio: ${scene.audio}`,
    scene.line,
    scene.end,
  ].join("\n");
}

export function toolPrompts(kit: DramaKit, youtubeTitle: string, youtubeDetails: string): ToolPrompts {
  return {
    still: [
      qualityGate,
      "Only use this if your ChatGPT chat can create images. If ChatGPT says the image tool is unavailable, stop and make the stills in Google Flow instead. Do not ask for a CLI or API key.",
      "",
      "Draw stills for this original short. Do not invent a new story or extra people.",
      "",
      castBlock(kit),
      "",
      "Draw one still of these people together:",
      kit.mainThumbnail,
      "",
      "Then draw one clear portrait of each person on a plain background, for use as a face reference.",
      "Same faces and clothes in every picture. High detail eyes and skin. No text, letters, logos, or watermarks.",
    ].join("\n"),
    portraits: kit.cast.map((person) => ({
      label: `${person.name} portrait`,
      prompt: [
        qualityGate,
        "In Google Flow, switch to Image. Use the strongest image model available. Square portrait.",
        "",
        `Clear head-and-shoulders portrait of ${person.name} only, on a plain dark background.`,
        person.look,
        person.posture,
        "Neutral expression, eyes sharp, natural skin texture, locked costume. No text, letters, logos, or watermarks.",
      ].join("\n"),
    })),
    clips: kit.scenes.map((scene, index) => ({
      label: scene.label,
      prompt: clipBlock(kit, index),
    })),
    cover: [
      qualityGate,
      "In Google Flow, switch to Image. Use the strongest image model available.",
      "",
      kit.thumbnailStyle,
      "",
      kit.mainThumbnail,
      "",
      "If you already made face portraits, add them as ingredients so the faces match.",
    ].join("\n"),
    youtube: `${youtubeTitle}\n\n${youtubeDetails}`,
    caption: youtubeDetails,
  };
}
