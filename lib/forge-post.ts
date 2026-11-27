export type ForgePostInput = {
  name1: string;
  name2: string;
  look1: string;
  look2: string;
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
  const cleaned = value.trim().replace(/\s+/g, " ").replace(/\.$/, "");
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

function withShortsTags(baseTitle: string) {
  const tags = "#animefight #shorts";
  const combined = `${baseTitle} ${tags}`;
  if (combined.length <= 100) return combined;
  const room = 100 - tags.length - 1;
  if (room < 12) return tags;
  return `${baseTitle.slice(0, room).trim()} ${tags}`;
}

export type ForgePostPack = {
  title: string;
  shortsTitle: string;
  description: string;
  hashtags: string;
  caption: string;
  youtube: string;
  shorts: string;
};

export function buildForgePost(input: ForgePostInput): ForgePostPack {
  const a = cleanName(input.name1, "Fighter One");
  const b = cleanName(input.name2, "Fighter Two");
  const aLook = shortLine(input.look1, 140) || "an original fighter with a bold silhouette";
  const bLook = shortLine(input.look2, 140) || "an original fighter with a bold silhouette";
  const aPower = shortLine(input.power1, 90) || "a signature ability";
  const bPower = shortLine(input.power2, 90) || "a signature ability";
  const place = shortLine(input.arena, 110) || "an original battlefield";
  const tone = input.tone.trim() || "intense";
  const style = input.style.trim() || "cinematic animation";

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

  const shortsTitle = withShortsTags(title.length > 70 ? `${a} vs ${b}` : title);

  const hashtags = [
    "#BattleForge",
    "#OriginalCharacters",
    "#OCFight",
    "#WhoWouldWin",
    "#animefight",
    "#shorts",
    "#ShortFilm",
    tagify(a),
    tagify(b),
  ]
    .filter(Boolean)
    .filter((tag, index, list) => list.indexOf(tag) === index)
    .join(" ");

  const description = [
    `${a}`,
    aLook,
    `Ability: ${aPower}.`,
    "",
    `${b}`,
    bLook,
    `Ability: ${bPower}.`,
    "",
    `Arena: ${place}`,
    `${tone} · ${style}`,
    "",
    "Original characters only. Made with Battle Forge.",
    "",
    hashtags,
  ].join("\n");

  const caption = [
    `${a}: ${aLook}`,
    `Ability — ${aPower}`,
    "",
    `${b}: ${bLook}`,
    `Ability — ${bPower}`,
    "",
    `Arena — ${place}`,
    "",
    hashtags,
  ].join("\n");

  const youtube = `${title}\n\n${description}`;
  const shorts = [
    shortsTitle,
    "",
    `${a}: ${aLook}`,
    `Ability: ${aPower}.`,
    "",
    `${b}: ${bLook}`,
    `Ability: ${bPower}.`,
    "",
    `Arena: ${place}`,
    "",
    hashtags,
  ].join("\n");

  return { title, shortsTitle, description, hashtags, caption, youtube, shorts };
}
