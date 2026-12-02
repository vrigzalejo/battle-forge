import type { Gender } from "./forge-surprise";
import { ANIME_CAST, asAnimeStyle } from "./forge-ltx";

export type FilmMinutes = 2 | 5 | 10;

export type BattleStory = {
  premise: string;
  bond: string;
  want1: string;
  want2: string;
  turn: string;
  lastLine: string;
};

export type FilmClip = {
  index: number;
  act: number;
  actTitle: string;
  title: string;
  seconds: number;
  speaker: string;
  line: string;
  shot: string;
  action: string;
  arena: string;
  prompt: string;
};

export type FilmAct = {
  number: number;
  title: string;
  purpose: string;
  clips: FilmClip[];
};

export type BattleFilm = {
  title: string;
  logline: string;
  minutes: FilmMinutes;
  clipCount: number;
  clipSeconds: number;
  acts: FilmAct[];
};

export type BattleFilmInput = {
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
  tone: string;
  ending: string;
  filmMinutes: FilmMinutes;
  premise: string;
  bond: string;
  want1: string;
  want2: string;
  turn: string;
  lastLine: string;
};

const ACTS = [
  {
    title: "The stake",
    purpose: "They meet and say why the fight has to happen. The arena is still intact.",
    titles: ["Arrival", "The reason", "The answer", "Old loyalty", "The ask", "The refusal", "The stare"],
  },
  {
    title: "First clash",
    purpose: "The powers come out. A short line between hits, then the exchange continues.",
    titles: ["First hit", "Answer", "Exchange", "Taunt", "Reversal", "Pressure", "Breath"],
  },
  {
    title: "The turn",
    purpose: "The secret is spoken while the arena starts to break.",
    titles: ["The question", "The secret", "The rest", "The admission", "The cost", "The choice"],
  },
  {
    title: "The break",
    purpose: "One fighter is losing. A vow. Then the surge.",
    titles: ["Driven back", "The vow", "Refuse to fall", "The surge"],
  },
  {
    title: "The finish",
    purpose: "The last clash, one last line, then one fighter in the poster pose.",
    titles: ["Final lock", "Last words", "The poster"],
  },
] as const;

const PLAN: Record<FilmMinutes, number[]> = {
  2: [2, 1, 3, 1, 1],
  5: [3, 4, 6, 4, 3],
  10: [6, 8, 12, 8, 6],
};

const CLIP_SECONDS = 15;

const QUIET_CAMERAS = [
  "Widescreen establishing, then a slow push toward the faces.",
  "Medium two-shot. Both faces readable. The camera barely moves.",
  "Start on the speaker, then drift to the listener in the same shot.",
  "Low angle through dust, then rise to eye level.",
  "A short orbit that ends facing the listener.",
  "Over-the-shoulder from the listener into the speaker.",
  "Crane down from the arena into a tight two-shot.",
  "Profile view as they shift their weight and hold.",
];

const FIGHT_CAMERAS = [
  "Wide crane that drops into the impact.",
  "Low angle on the strike, then follow the counter.",
  "Tracking beside a dash. Faces are sharp when they stop.",
  "Orbit through the clash, with one clear impact in the middle.",
  "Close on the ability, then pull back until both bodies fit.",
  "Over-the-shoulder into the incoming hit.",
];

type Speaker = "a" | "b";
type Spoken = { speaker: Speaker; text: string };

type Cast = {
  a: string;
  b: string;
  lookA: string;
  lookB: string;
  powerA: string;
  powerB: string;
  arena: string;
  style: string;
  tone: string;
  ending: string;
  poster: string;
  other: string;
  story: BattleStory;
};

function nameOr(value: string, fallback: string) {
  return value.trim() || fallback;
}

function wordsOf(text: string) {
  return text
    .replace(/[“”"]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function clipLine(text: string, fallback: string) {
  const words = wordsOf(text);
  if (!words.length) return fallback;
  return words.slice(0, 12).join(" ");
}

function chunks(text: string, size = 12) {
  const words = wordsOf(text);
  const parts: string[] = [];
  for (let index = 0; index < words.length; index += size) {
    parts.push(words.slice(index, index + size).join(" "));
  }
  return parts;
}

function titleFor(act: number, index: number) {
  const list = ACTS[act].titles;
  const base = list[index % list.length];
  const pass = Math.floor(index / list.length);
  return pass === 0 ? base : `${base} ${pass + 1}`;
}

function shotFor(act: number, index: number) {
  const list = act === 0 ? QUIET_CAMERAS : FIGHT_CAMERAS;
  return list[index % list.length];
}

function arenaNow(act: number, index: number, count: number) {
  const phase = count <= 1 ? 1 : index / (count - 1);
  if (act === 0) return "The arena is intact. Dust has not lifted yet. No craters.";
  if (act === 1) {
    return phase < 0.5
      ? "First cracks only. Sparks and small debris. Nothing has collapsed."
      : "The ground is scarred and speed trails cut the air. The structure still stands.";
  }
  if (act === 2) {
    return phase < 0.5
      ? "The arena tears. Loose pieces lift and hang in the air."
      : "Craters are open. The battlefield itself is being used as a weapon.";
  }
  if (act === 3) {
    return phase < 0.5
      ? "Half the arena is ruined. One fighter is driven into the debris."
      : "A fresh aura surge blows the dust outward. The ruin lights up.";
  }
  return phase < 0.85
    ? "The arena is remade around the final clash. Shockwave rings flatten what is left."
    : "Dust is settling for a single poster frame.";
}

function fillKeepLast(base: Array<Spoken | null>, count: number, extras: Array<Spoken | null>) {
  if (count <= 0) return [];
  if (base.length === 0) return Array.from({ length: count }, (_, index) => extras[index % extras.length] ?? null);
  if (base.length >= count) {
    if (count === 1) return [base[base.length - 1]];
    return [...base.slice(0, count - 1), base[base.length - 1]];
  }
  const head = base.slice(0, -1);
  const last = base[base.length - 1];
  let extra = 0;
  while (head.length + 1 < count) {
    head.push(extras[extra % extras.length] ?? null);
    extra += 1;
  }
  return [...head, last];
}

function linesForAct(act: number, count: number, cast: Cast): Array<Spoken | null> {
  const wantA = clipLine(cast.story.want1, "Let it break.");
  const wantB = clipLine(cast.story.want2, "Leave it whole.");
  const premise = clipLine(cast.story.premise, "Look at what we made.");

  if (act === 0) {
    return fillKeepLast(
      [
        null,
        { speaker: "a", text: wantA },
        { speaker: "b", text: wantB },
        { speaker: "a", text: premise },
        { speaker: "b", text: "We are not strangers." },
        { speaker: "a", text: "That is why I can do this." },
        null,
      ],
      count,
      [
        { speaker: "b", text: "I remember." },
        null,
        { speaker: "a", text: "Say you will let it go." },
        { speaker: "b", text: "Say you will leave it whole." },
        null,
      ],
    );
  }

  if (act === 1) {
    return fillKeepLast(
      [
        null,
        { speaker: "a", text: "Come on." },
        null,
        { speaker: "b", text: "That all?" },
        null,
        { speaker: "a", text: "Again." },
        { speaker: "b", text: "Still standing." },
      ],
      count,
      [null, { speaker: "a", text: "Don't blink." }, null, { speaker: "b", text: "I don't." }],
    );
  }

  if (act === 2) {
    const reveal = chunks(cast.story.turn, 12);
    const parts = reveal.length ? reveal : ["I kept you here."];
    const reactions = ["Go on.", "I heard you.", "Say the rest.", "That was you."];
    const sequence: Array<Spoken | null> = [{ speaker: "a", text: "Tell me the truth." }];
    parts.forEach((part, index) => {
      sequence.push({ speaker: "b", text: part });
      if (index < parts.length - 1) sequence.push({ speaker: "a", text: reactions[index % reactions.length] });
    });
    sequence.push({ speaker: "a", text: "You kept me here." });
    sequence.push({ speaker: "b", text: "I did." });
    sequence.push(null);
    sequence.push({ speaker: "a", text: "Then we finish it." });
    return fillKeepLast(sequence, count, [null, { speaker: "b", text: "Keep swinging." }, null, { speaker: "a", text: "I am." }]);
  }

  if (act === 3) {
    return fillKeepLast(
      [
        null,
        { speaker: "a", text: wantA },
        null,
        { speaker: "b", text: wantB },
        { speaker: "a", text: "Get up." },
        { speaker: "b", text: "Watch me." },
        { speaker: "a", text: "Now." },
      ],
      count,
      [null, { speaker: "b", text: "Not yet." }, null, { speaker: "a", text: "I am not done." }],
    );
  }

  const speaker: Speaker = cast.poster === cast.a ? "b" : "a";
  const spoken = (chunks(cast.story.lastLine, 12).length ? chunks(cast.story.lastLine, 12) : ["Then finish it."]).map(
    (text) => ({ speaker, text }),
  );
  if (count <= 1) return [spoken[spoken.length - 1] ?? null];
  const result: Array<Spoken | null> = Array.from({ length: count }, () => null);
  let slot = count - 2;
  for (let index = spoken.length - 1; index >= 0 && slot >= 0; index -= 1) {
    result[slot] = spoken[index];
    slot -= 1;
  }
  return result;
}

function speakerName(spoken: Spoken, cast: Cast) {
  return spoken.speaker === "a" ? cast.a : cast.b;
}

function actionFor(act: number, index: number, count: number, spoken: Spoken | null, cast: Cast) {
  const phase = count <= 1 ? 1 : index / (count - 1);
  const attacker = index % 2 === 0 ? cast.a : cast.b;
  const defender = attacker === cast.a ? cast.b : cast.a;
  const attackPower = attacker === cast.a ? cast.powerA : cast.powerB;
  const defendPower = attacker === cast.a ? cast.powerB : cast.powerA;
  const pace = phase < 0.34 ? "This is still the opening of the beat." : phase < 0.67 ? "The beat is in the middle now." : "This is the end of the beat.";

  if (act === 0) {
    if (index === 0) {
      return `Open on ${cast.arena}. ${cast.a} and ${cast.b} find each other across the space. Situation: ${cast.story.premise} No strike yet.`;
    }
    if (!spoken) {
      return `${cast.a} and ${cast.b} hold a charged stare. ${cast.powerA} flickers once around ${cast.a} and dies down. ${cast.b} does not step back. ${pace}`;
    }
    const other = spoken.speaker === "a" ? cast.b : cast.a;
    return `${speakerName(spoken, cast)} speaks and stays still. ${other} listens. History between them: ${cast.story.bond} No full attack yet. ${pace}`;
  }

  if (act === 4 && index === count - 1) {
    const endingLine = /[.!?]$/.test(cast.ending.trim()) ? cast.ending.trim() : `${cast.ending.trim()}.`;
    return `The clash ends. ${endingLine} ${
      spoken ? `${speakerName(spoken, cast)} says the last line, then the pose holds. ` : ""
    }Hold on ${cast.poster} alone in a heroic poster pose. ${cast.other} is out of the frame. Face readable, costume locked, aura still flickering.`;
  }

  if (act === 2 && spoken?.speaker === "b" && phase < 0.75) {
    return `${cast.b} stops the exchange long enough to speak. ${cast.a} holds the next hit and listens. ${cast.powerA} and ${cast.powerB} stay lit and unused for this breath. ${pace}`;
  }

  if (act === 3 && phase > 0.7) {
    return `${cast.a} and ${cast.b} are both driven to the edge, then surge at the same time. ${cast.powerA} and ${cast.powerB} flood the frame. ${pace}`;
  }

  if (spoken) {
    return `${attacker} attacks with their ability: ${attackPower}. ${defender} answers with their ability: ${defendPower}. Then ${speakerName(spoken, cast)} gets one short line out between the hits. One exchange only. ${pace}`;
  }

  return `${attacker} attacks with their ability: ${attackPower}. ${defender} answers with their ability: ${defendPower}. Readable hits, locked costumes, no third person. ${pace}`;
}

function audioFor(act: number, spoken: Spoken | null) {
  const voice = spoken ? "The spoken line is clear and short." : "Breath and effort only. Nobody speaks.";
  if (act === 0) return `Wind and room tone. No music. ${voice}`;
  if (act === 1) return `Impacts, cloth, and short breath. No score yet. ${voice}`;
  if (act === 2) return `Impacts under a low tone while the secret is spoken. ${voice}`;
  if (act === 3) return `Heavier hits. A score starts under the surge. ${voice}`;
  return `The score is full under the last clash. ${voice}`;
}

function endFor(act: number, index: number, count: number, cast: Cast) {
  if (act === 4 && index === count - 1) {
    return `End on ${cast.poster} alone. Bold silhouette, face readable, costume locked. Do not bring ${cast.other} back into the frame.`;
  }
  return "End on a frame the next clip can continue: both fighters visible, costumes locked, arena left in this state.";
}

function posterName(ending: string, a: string, b: string) {
  const text = ending.toLowerCase();
  const aIn = text.includes(a.toLowerCase());
  const bIn = text.includes(b.toLowerCase());
  if (aIn && !bIn) return a;
  if (bIn && !aIn) return b;
  return a;
}

type StoryContext = {
  a: string;
  b: string;
  subA: string;
  subB: string;
  objA: string;
  objB: string;
};

function storyContext(input: {
  name1: string;
  name2: string;
  gender1: Gender;
  gender2: Gender;
}): StoryContext {
  const femaleA = input.gender1 === "female";
  const femaleB = input.gender2 === "female";
  return {
    a: nameOr(input.name1, "Fighter One"),
    b: nameOr(input.name2, "Fighter Two"),
    subA: femaleA ? "She" : "He",
    subB: femaleB ? "She" : "He",
    objA: femaleA ? "her" : "him",
    objB: femaleB ? "her" : "him",
  };
}

const STORY_VARIANTS: Array<(c: StoryContext) => BattleStory> = [
  (c) => ({
    premise: `${c.a} and ${c.b} cannot both leave this battlefield standing.`,
    bond: `They fought on the same side once. ${c.subA} still knows ${c.b}'s timing. ${c.subB} no longer trusts ${c.a} to stop.`,
    want1: "Let it break. I will hold the fall.",
    want2: "Leave it whole, and walk away.",
    turn: `${c.b} kept ${c.a} here on purpose. This fight is how ${c.a} finally hears it.`,
    lastLine: "Then finish it without me.",
  }),
  (c) => ({
    premise: `${c.b} was sent to bring ${c.a} back. ${c.a} would rather end it here.`,
    bond: `${c.subB} knows every route ${c.a} runs. ${c.subA} knows ${c.objB} will not miss twice.`,
    want1: "Stop chasing me.",
    want2: "Come back alive.",
    turn: `${c.b} was offered a pardon if ${c.a} falls. ${c.subB} has not said yes.`,
    lastLine: "Then stop following.",
  }),
  (c) => ({
    premise: `${c.a} owes ${c.b} a life, and ${c.b} has come to collect it.`,
    bond: `${c.subA} saved ${c.objB} once. ${c.subB} has tried ever since to repay it the wrong way.`,
    want1: "The debt is paid.",
    want2: "Not until you live.",
    turn: `${c.a} took the blow meant for ${c.b}. ${c.b} never forgave ${c.objA} for it.`,
    lastLine: "We are even.",
  }),
  (c) => ({
    premise: `They raised this place together. Only one of them still wants it to stand.`,
    bond: `${c.subA} laid the first stone. ${c.subB} swore to guard it. One of them lied.`,
    want1: "Let it come down.",
    want2: "Not while I breathe.",
    turn: `${c.b} has been feeding this place with ${c.a}'s strength. ${c.a} was the fuel, not the partner.`,
    lastLine: "Keep it. I am done.",
  }),
  (c) => ({
    premise: `${c.a} promised to leave before the fight. ${c.b} came to make that promise true.`,
    bond: `They were going to walk out together. ${c.subA} stayed. ${c.subB} came back armed.`,
    want1: "I am not leaving.",
    want2: "You gave me your word.",
    turn: `${c.a} stayed because ${c.b} was never meant to survive the exit. ${c.b} found the order.`,
    lastLine: "I lied to keep you alive.",
  }),
  (c) => ({
    premise: `${c.a} is out of time. ${c.b} is the only one who can finish what is coming.`,
    bond: `${c.subA} taught ${c.b} the last step, then refused to take it. ${c.subB} came to force the lesson.`,
    want1: "End it clean.",
    want2: "Not your way.",
    turn: `Something under this field wakes if neither of them yields. ${c.b} knew, and still came.`,
    lastLine: "Then we break it together.",
  }),
];

export function suggestStory(
  input: {
    name1: string;
    name2: string;
    gender1: Gender;
    gender2: Gender;
    arena: string;
  },
  variant = 0,
): BattleStory {
  const index = ((variant % STORY_VARIANTS.length) + STORY_VARIANTS.length) % STORY_VARIANTS.length;
  return STORY_VARIANTS[index](storyContext(input));
}

export function rollStory(
  input: {
    name1: string;
    name2: string;
    gender1: Gender;
    gender2: Gender;
    arena: string;
  },
  avoidPremise = "",
): BattleStory {
  const start = Math.floor(Math.random() * STORY_VARIANTS.length);
  const current = avoidPremise.trim();
  for (let step = 0; step < STORY_VARIANTS.length; step += 1) {
    const story = suggestStory(input, start + step);
    if (story.premise.trim() !== current) return story;
  }
  return suggestStory(input, start);
}

export const DEFAULT_STORY: BattleStory = {
  premise: "Kite came to cut the atelier free of the city. Marrow built it to hold the storm in place.",
  bond: "They built the atelier together. She carried his ivory into the sky. He grounded her wind so the city could sleep.",
  want1: "The city breathes if this place falls.",
  want2: "If it falls, the storm takes every roof.",
  turn: "Marrow sealed Kite's route on purpose, to keep her from leaving.",
  lastLine: "Then hold the sky without me.",
};

function storyFrom(input: BattleFilmInput): BattleStory {
  const suggested = suggestStory(input);
  const pick = (value: string, fallback: string) => (value.trim() ? value.trim() : fallback);
  return {
    premise: pick(input.premise, suggested.premise),
    bond: pick(input.bond, suggested.bond),
    want1: pick(input.want1, suggested.want1),
    want2: pick(input.want2, suggested.want2),
    turn: pick(input.turn, suggested.turn),
    lastLine: pick(input.lastLine, suggested.lastLine),
  };
}

export function buildBattleFilm(input: BattleFilmInput): BattleFilm {
  const a = nameOr(input.name1, "Fighter One");
  const b = nameOr(input.name2, "Fighter Two");
  const ending = input.ending.replaceAll("Fighter One", a).replaceAll("Fighter Two", b);
  const poster = posterName(ending, a, b);
  const story = storyFrom(input);
  const cast: Cast = {
    a,
    b,
    lookA: input.look1.trim() || "an original fighter with a bold silhouette",
    lookB: input.look2.trim() || "an original fighter with a bold silhouette",
    powerA: input.power1.trim() || "a signature ability",
    powerB: input.power2.trim() || "a signature ability",
    arena: input.arena.trim() || "an original battlefield",
    style: asAnimeStyle(input.style),
    tone: input.tone.trim() || "mythic and dramatic",
    ending,
    poster,
    other: poster === a ? b : a,
    story,
  };

  const counts = PLAN[input.filmMinutes];
  let index = 1;
  const acts: FilmAct[] = ACTS.map((act, actIndex) => {
    const count = counts[actIndex];
    const spoken = linesForAct(actIndex, count, cast);
    const clips: FilmClip[] = spoken.map((line, clipIndex) => {
      const draft = {
        index,
        act: actIndex + 1,
        actTitle: act.title,
        title: actIndex === 4 && clipIndex === count - 1 ? "The poster" : titleFor(actIndex, clipIndex),
        seconds: CLIP_SECONDS,
        speaker: line ? speakerName(line, cast) : "",
        line: line?.text ?? "",
        shot: shotFor(actIndex, clipIndex),
        action: actionFor(actIndex, clipIndex, count, line, cast),
        arena: arenaNow(actIndex, clipIndex, count),
      };
      index += 1;
      const isPoster = actIndex === 4 && clipIndex === count - 1;
      const prompt = [
        `Anime battle shot. About 15 seconds of story. Render shorter pieces from this same beat and chain them. One continuous shot per piece. No on-screen text, subtitles, logos, or watermarks. ${ANIME_CAST}`,
        `Style: ${cast.style}. Mood: ${cast.tone}.`,
        `If images are attached, the first is the portrait of ${cast.a}, the second is the portrait of ${cast.b}, and the third is the face-off in this arena. Match those faces, hair, costumes, and the place. Do not add anyone else.`,
        "",
        `• ${cast.a}: ${cast.lookA}. Ability: ${cast.powerA}.`,
        `• ${cast.b}: ${cast.lookB}. Ability: ${cast.powerB}.`,
        "",
        `SETTING: ${cast.arena}.`,
        `ARENA NOW: ${draft.arena}`,
        "CONTINUITY: Same two fighters as every other clip in this film. Exact same face, hair color, costume details, and silhouette as the reference stills. No redesign.",
        "",
        `Clip ${draft.index} — Act ${draft.act} ${draft.actTitle} — ${draft.title}`,
        `Shot: ${draft.shot}`,
        `Action: ${draft.action}`,
        `Performance: Faces stay readable and match the locked portraits. ${
          line ? `${draft.speaker} speaks the line. The other answers with a look, not a speech.` : "No one speaks. The feeling is in the body and the eyes."
        }`,
        line
          ? `Dialogue, ${draft.speaker} only, one short line: "${draft.line}" The other fighter does not speak.`
          : "Dialogue: none. Mouths stay closed except for breath and effort.",
        `Audio: ${audioFor(actIndex, line)}`,
        `End: ${isPoster ? endFor(4, count - 1, count, cast) : endFor(actIndex, clipIndex, count, cast)}`,
      ].join("\n");
      return { ...draft, prompt };
    });
    return { number: actIndex + 1, title: act.title, purpose: act.purpose, clips };
  });

  return {
    title: `${a} vs ${b}`,
    logline: `${story.premise} ${story.bond}`,
    minutes: input.filmMinutes,
    clipCount: counts.reduce((sum, count) => sum + count, 0),
    clipSeconds: CLIP_SECONDS,
    acts,
  };
}

export function formatAct(act: FilmAct) {
  return act.clips.map((clip) => `===== CLIP ${clip.index}: ${clip.title.toUpperCase()} =====\n${clip.prompt}`).join("\n\n");
}

export function formatBattleFilm(film: BattleFilm) {
  const lines = [
    `${film.title} — ${film.minutes} minute battle film`,
    `${film.clipCount} clips · ${film.clipSeconds} seconds each · cut together to about ${film.minutes} minutes`,
    "",
    film.logline,
    "",
    "Shoot the character portraits first, then generate one clip at a time with those stills attached.",
    "",
  ];
  for (const act of film.acts) {
    lines.push(`ACT ${act.number} — ${act.title.toUpperCase()}`);
    lines.push(act.purpose);
    lines.push("");
    for (const clip of act.clips) {
      lines.push(`===== CLIP ${clip.index}: ${clip.title.toUpperCase()} (${clip.seconds}s) =====`);
      lines.push(clip.line ? `${clip.speaker}: "${clip.line}"` : "Dialogue: none");
      lines.push(clip.prompt);
      lines.push("");
    }
  }
  return lines.join("\n").trim() + "\n";
}
