export type ForgePostInput = {
  name1: string;
  name2: string;
  power1: string;
  power2: string;
  arena: string;
  style: string;
  tone: string;
  duration: string;
};

function cleanName(value: string, fallback: string) {
  const name = value.trim();
  return name || fallback;
}

function shortLine(value: string, max: number) {
  const cleaned = value.trim().replace(/\.$/, "");
  if (!cleaned) return "";
  return cleaned.length > max ? `${cleaned.slice(0, max - 1).trim()}…` : cleaned;
}

function tagify(value: string) {
  const words = value
    .replace(/['’]/g, "")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .slice(0, 4);
  if (words.length === 0) return "";
  return `#${words.map((word) => word[0].toUpperCase() + word.slice(1).toLowerCase()).join("")}`;
}

export type ForgePostPack = {
  title: string;
  description: string;
  hashtags: string;
  caption: string;
  youtube: string;
  shorts: string;
};

export function buildForgePost(input: ForgePostInput): ForgePostPack {
  const a = cleanName(input.name1, "Fighter One");
  const b = cleanName(input.name2, "Fighter Two");
  const aPower = shortLine(input.power1, 56) || "a signature ability";
  const bPower = shortLine(input.power2, 56) || "a signature ability";
  const place = shortLine(input.arena, 64) || "an original battlefield";

  const titleOptions = [
    `${a} vs ${b}`,
    `${a} vs ${b}: First Spark`,
    `${a} vs ${b} | One Arena Left`,
    `Clash: ${a} & ${b}`,
    `${a} Meets ${b}`,
    `Nightfall Duel: ${a} vs ${b}`,
    `${a} vs ${b} — Hold the Last Frame`,
    `Two Originals. One Collision. ${a} vs ${b}`,
    `${a} vs ${b}: The Quiet Before Impact`,
    `Forge Match ${a} × ${b}`,
  ];

  const hash = Math.abs(
    `${a}|${b}|${input.arena}|${input.tone}`.split("").reduce((sum, char) => (sum * 33 + char.charCodeAt(0)) >>> 0, 7),
  );
  let title = titleOptions[hash % titleOptions.length];
  if (title.length > 90) {
    title = `${a} vs ${b}`;
  }

  const hashtags = [
    "#BattleForge",
    "#OriginalCharacters",
    "#OCFight",
    "#WhoWouldWin",
    "#AnimeFight",
    "#ShortFilm",
    tagify(a),
    tagify(b),
  ]
    .filter(Boolean)
    .filter((tag, index, list) => list.indexOf(tag) === index)
    .join(" ");

  const description = [
    `${a} vs ${b}.`,
    "",
    "An original-character clash built for one clean, unforgettable exchange.",
    "",
    `${a}`,
    aPower,
    "",
    `${b}`,
    bPower,
    "",
    `Arena`,
    place,
    "",
    `Tone: ${input.tone.trim() || "intense"}.`,
    `Style: ${input.style.trim() || "cinematic animation"}.`,
    "",
    "Stay for the final pose.",
    "Who walks away? Tell us below.",
    "",
    "Original characters only.",
    "Made with Battle Forge.",
    "",
    hashtags,
  ].join("\n");

  const caption = [
    `${a} vs ${b}`,
    "",
    `${a} — ${aPower}`,
    `${b} — ${bPower}`,
    "",
    place,
    "",
    "Who wins?",
    "",
    hashtags,
  ].join("\n");

  const youtube = `${title}\n\n${description}`;
  const shorts = [
    title,
    "",
    `${a} vs ${b}`,
    "Original characters. One clash.",
    "Who wins?",
    "",
    hashtags,
  ].join("\n");

  return { title, description, hashtags, caption, youtube, shorts };
}
