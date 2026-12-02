export type LtxHardwareId = "macbook" | "rtx5070";

export type LtxHardwareProfile = {
  id: LtxHardwareId;
  label: string;
  role: "writer" | "renderer";
  summary: string;
  /** Max practical single local clip on Cautious mode. */
  maxBeatSeconds720: number;
  maxBeatSeconds1080: number;
  recommendedResolution: "720p" | "1080p";
  fps: number;
  aspect: string;
  model: string;
};

export const LTX_HARDWARE: Record<LtxHardwareId, LtxHardwareProfile> = {
  macbook: {
    id: "macbook",
    label: "MacBook (writer)",
    role: "writer",
    summary: "Write and split prompts here. Free local GPU renders are not on this machine.",
    maxBeatSeconds720: 0,
    maxBeatSeconds1080: 0,
    recommendedResolution: "720p",
    fps: 24,
    aspect: "16:9 or 9:16",
    model: "—",
  },
  rtx5070: {
    id: "rtx5070",
    label: "Desktop · RTX 5070 (12 GB)",
    role: "renderer",
    summary: "Generate local clips on Windows. Single jobs fit ~20s @ 720p or ~10s @ 1080p; longer fights are stitched beats.",
    maxBeatSeconds720: 10,
    maxBeatSeconds1080: 8,
    recommendedResolution: "720p",
    fps: 24,
    aspect: "16:9 or 9:16",
    model: "LTX-2.5 Fast",
  },
};

export type LtxForgeInput = {
  name1: string;
  gender1?: string;
  look1: string;
  power1: string;
  name2: string;
  gender2?: string;
  look2: string;
  power2: string;
  arena: string;
  style: string;
  duration: string;
  tone: string;
  ending: string;
};

export type LtxBeat = {
  index: number;
  title: string;
  seconds: number;
  action: string;
  prompt: string;
};

export type LtxBeatPlan = {
  hardware: LtxHardwareProfile;
  resolution: "720p" | "1080p";
  targetSeconds: number;
  beatSeconds: number;
  beats: LtxBeat[];
  stitchNote: string;
  settingsLine: string;
};

type BeatSeed = {
  title: string;
  action: (a: string, b: string, ending: string) => string;
};

const BEAT_SEEDS: BeatSeed[] = [
  {
    title: "Stare-down",
    action: (a, b) =>
      `Open on a widescreen establishing shot, then a charged shonen stare-down between ${a} and ${b}: wind, sparks, silent tension, roaring auras rising (Dragon Ball energy-war vibe), afterimage feints (Naruto-speed vibe). No full fight yet — end on the breath before the first strike. Original moves only; do not copy franchise characters or named techniques.`,
  },
  {
    title: "Opening clash",
    action: (a, b) =>
      `${a} launches first with a signature ability that fills the frame like an ultimate technique / blockbuster VFX beat. ${b} counters with blur-speed ninja timing, a substitution-style reverse, and a stylish reversal. Opening clash only: raw aura power vs blinding speed — readable hits, costumes locked, cratering impacts.`,
  },
  {
    title: "Mid exchange",
    action: (a, b) =>
      `Mid-fight flight dogfight and chase between ${a} and ${b}: afterimages, clone-like misdirects, taijutsu flurries cutting into charged blast pressure. Mix Naruto-speed feints with Dragon Ball–scale aura clashes. Environment starts taking damage — finisher not yet.`,
  },
  {
    title: "Arena weapon",
    action: (a, b) =>
      `${a} and ${b} turn the battlefield into a weapon — elemental traps, terrain shatter, lift, crater, speed-trail carving, shockwave rings. Escalate shonen spectacle; both fighters stay distinct. End on a near-miss that sets up desperation.`,
  },
  {
    title: "Near-defeat surge",
    action: (a, b) =>
      `Near-defeat close-up: one fighter driven back, then a desperate screaming power-up / transformation-level aura surge. ${a} and ${b} lock into a colliding energy struggle / beam-pressure clash that remakes the arena. Hold the pressure — do not freeze on the poster yet.`,
  },
  {
    title: "Finisher poster",
    action: (a, b, ending) =>
      `Final surge into the finish: ${ending}. End on ONE fighter only in a signature heroic poster pose in settling dust/debris — bold silhouette, face readable, costume locked, aura flickering like a season-finale freeze. Do not end on both fighters sharing the frame.`,
  },
];

function parseDurationSeconds(duration: string) {
  const match = duration.match(/(\d+)/);
  return match ? Number.parseInt(match[1], 10) : 30;
}

function nameOr(value: string, fallback: string) {
  return value.trim() || fallback;
}

function pickSeeds(count: number): BeatSeed[] {
  if (count >= BEAT_SEEDS.length) return BEAT_SEEDS;
  if (count <= 1) return [BEAT_SEEDS[BEAT_SEEDS.length - 1]];
  if (count === 2) return [BEAT_SEEDS[0], BEAT_SEEDS[BEAT_SEEDS.length - 1]];
  if (count === 3) return [BEAT_SEEDS[0], BEAT_SEEDS[2], BEAT_SEEDS[BEAT_SEEDS.length - 1]];
  if (count === 4) return [BEAT_SEEDS[0], BEAT_SEEDS[1], BEAT_SEEDS[2], BEAT_SEEDS[BEAT_SEEDS.length - 1]];
  if (count === 5) return [BEAT_SEEDS[0], BEAT_SEEDS[1], BEAT_SEEDS[2], BEAT_SEEDS[4], BEAT_SEEDS[BEAT_SEEDS.length - 1]];
  return BEAT_SEEDS;
}

export const ANIME_CAST =
  "Draw every person as an anime character, never a real human. Stylized anime face, large expressive eyes, clean linework, simplified skin with no pores and no photographic texture. Not live-action, not photoreal, not an actor.";

export const IDENTITY_LOCK =
  "Exact same face, hair color, costume details, and silhouette as the reference stills. No redesign.";

export function asAnimeStyle(style: string) {
  const value = style.trim();
  if (!value || /live-action|photoreal|real human/i.test(value)) return "Original anime-inspired cinematic 2D";
  return value;
}

function sharedHeader(input: LtxForgeInput, seconds: number, beatLabel: string) {
  const a = nameOr(input.name1, "Fighter One");
  const b = nameOr(input.name2, "Fighter Two");
  const lookA = input.look1.trim();
  const lookB = input.look2.trim();
  const powerA = input.power1.trim() || "a signature ability";
  const powerB = input.power2.trim() || "a signature ability";

  const style = asAnimeStyle(input.style);
  return `Create an original ${seconds}-second anime battle beat (${beatLabel}) in the style of ${style}. Mood: ${input.tone}.
${ANIME_CAST}
FIGHT DNA (intensity only — invent original moves; do NOT copy Dragon Ball / Naruto characters, costumes, logos, hand seals, or named techniques): Dragon Ball Z/Super energy-war grammar (roaring auras, flight clashes, beam-pressure locks, shockwave rings, transformation surges) fused with Naruto-speed ninja grammar (afterimage dashes, clone-like feints, substitution reverses, taijutsu flurries, elemental bursts, hand-flash original casts). Huge scale, emotional close-ups, premium sakuga.
CHARACTERS (anime designs only; do not resemble franchise fighters — lock identity from the reference stills / first frames if provided):
• ${a}: ${lookA}. Ability: ${powerA}. Face, hair, costume, silhouette, and colors must stay identical to the reference still of ${a}.
• ${b}: ${lookB}. Ability: ${powerB}. Face, hair, costume, silhouette, and colors must stay identical to the reference still of ${b}.
SETTING: ${input.arena.trim()}. Shonen battlefield scale — terrain shatters, craters, and gets carved by speed trails and aura pressure.
CONTINUITY: Same two fighters as every other beat in this fight. ${IDENTITY_LOCK} Prefer image-to-video from the previous clip's last frame, with the locked stills attached as references. Spectacle over gore. No logos, franchise designs, or text artifacts.`;
}

export function buildPortraitPrompt(name: string, look: string, style: string) {
  const fighter = name.trim() || "Fighter";
  const appearance = look.trim() || "an original fighter with a bold silhouette";
  return `Create a single anime character portrait of ${fighter} for AI video reference. ${ANIME_CAST} ${appearance}. Style: ${asAnimeStyle(style)}. Front three-quarter view, face fully readable, costume locked, bold silhouette, clean background, no text, no logos, no other characters. This still will be reused as the identity lock / first-frame reference across multiple battle clips.`;
}

const POSE_STILLS = [
  "Close-up of the face, eyes and hair fully readable",
  "Three-quarter view, head and torso",
  "Full body in a mid-action stance, costume fully visible",
] as const;

export function buildPoseSheet(name: string, look: string, style: string) {
  const fighter = name.trim() || "Fighter";
  const appearance = look.trim() || "an original fighter with a bold silhouette";
  const locked = asAnimeStyle(style);
  return POSE_STILLS.map(
    (pose, index) =>
      `Pose ${index + 1} — ${pose}. Same character as the attached portrait of ${fighter}. ${IDENTITY_LOCK} ${ANIME_CAST} ${appearance}. Style: ${locked}. No text, no logos, no other characters.`,
  ).join("\n\n");
}

export function buildFaceoffPrompt(input: {
  name1: string;
  look1: string;
  name2: string;
  look2: string;
  arena: string;
  style: string;
}) {
  const a = input.name1.trim() || "Fighter One";
  const b = input.name2.trim() || "Fighter Two";
  const lookA = input.look1.trim() || "an original fighter with a bold silhouette";
  const lookB = input.look2.trim() || "an original fighter with a bold silhouette";
  const arena = input.arena.trim() || "an original battlefield";
  const style = asAnimeStyle(input.style);
  return `<ref_image_0> is ${a}: ${lookA}. <ref_image_1> is ${b}: ${lookB}. Both stand facing each other in ${arena}, about to fight, auras just starting, the arena still intact. ${a}'s face, hair, and costume match <ref_image_0>. ${b}'s face, hair, and costume match <ref_image_1>. ${ANIME_CAST} Style: ${style}. Both faces fully readable, bold silhouettes. No text, no logos, no extra people.`;
}

function sharedFooter(style: string) {
  return `VISUAL DIRECTION: ${asAnimeStyle(style)}. ${ANIME_CAST} High-end shonen anime cinematography, bold silhouettes, sakuga-level motion on key hits, roaring auras, elemental bursts, trailer-grade composition, consistent anime faces and outfits.`;
}

export function buildLtxBeatPlan(
  input: LtxForgeInput,
  hardwareId: LtxHardwareId = "rtx5070",
  resolution?: "720p" | "1080p",
): LtxBeatPlan {
  const hardware = LTX_HARDWARE[hardwareId];
  const res = resolution ?? hardware.recommendedResolution;
  const targetSeconds = parseDurationSeconds(input.duration);
  const maxBeat =
    hardware.role === "writer"
      ? LTX_HARDWARE.rtx5070.maxBeatSeconds720
      : res === "1080p"
        ? hardware.maxBeatSeconds1080
        : hardware.maxBeatSeconds720;

  const beatSeconds = Math.max(5, maxBeat);
  const beatCount = Math.max(1, Math.min(BEAT_SEEDS.length, Math.ceil(targetSeconds / beatSeconds)));
  const seeds = pickSeeds(beatCount);
  const a = nameOr(input.name1, "Fighter One");
  const b = nameOr(input.name2, "Fighter Two");
  const ending = input.ending.replaceAll("Fighter One", a).replaceAll("Fighter Two", b);

  // Distribute leftover seconds onto early beats so total ≈ target.
  const base = Math.floor(targetSeconds / beatCount);
  let remainder = targetSeconds - base * beatCount;
  const beats: LtxBeat[] = seeds.map((seed, index) => {
    const extra = remainder > 0 ? 1 : 0;
    if (remainder > 0) remainder -= 1;
    const seconds = Math.min(beatSeconds, Math.max(5, base + extra));
    const action = seed.action(a, b, ending);
    const label = `Beat ${index + 1}/${beatCount}: ${seed.title}`;
    const prompt = `${sharedHeader(input, seconds, label)}
ACTION: ${action}
${sharedFooter(input.style)}`;
    return {
      index: index + 1,
      title: seed.title,
      seconds,
      action,
      prompt,
    };
  });

  const total = beats.reduce((sum, beat) => sum + beat.seconds, 0);

  return {
    hardware,
    resolution: res,
    targetSeconds,
    beatSeconds,
    beats,
    stitchNote: `Generate each beat separately on the ${LTX_HARDWARE.rtx5070.label}, then stitch in order to ~${total}s (target ${targetSeconds}s).`,
    settingsLine: `${LTX_HARDWARE.rtx5070.model} · ${res} · ${LTX_HARDWARE.rtx5070.fps} fps · ${LTX_HARDWARE.rtx5070.aspect} · Cautious mode`,
  };
}

export function formatLtxBeatPack(plan: LtxBeatPlan) {
  const lines = [
    `LTX Desktop beat pack · ${plan.hardware.label}`,
    `Settings: ${plan.settingsLine}`,
    plan.stitchNote,
    "",
  ];
  for (const beat of plan.beats) {
    lines.push(`===== BEAT ${beat.index}: ${beat.title.toUpperCase()} (${beat.seconds}s) =====`);
    lines.push(beat.prompt);
    lines.push("");
  }
  return lines.join("\n").trim() + "\n";
}
