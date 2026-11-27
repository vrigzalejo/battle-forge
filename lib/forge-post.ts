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

function cleanLine(value: string) {
  return value.trim().replace(/\s+/g, " ");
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
  const aLook = cleanLine(input.look1) || "an original fighter with a bold silhouette";
  const bLook = cleanLine(input.look2) || "an original fighter with a bold silhouette";
  const aPower = cleanLine(input.power1) || "a signature ability";
  const bPower = cleanLine(input.power2) || "a signature ability";
  const place = cleanLine(input.arena) || "an original battlefield";
  const tone = input.tone.trim() || "intense";
  const style = input.style.trim() || "cinematic animation";

  // Shorts swipe titles stay plain "Name vs Name" — that format outperformed poetic subtitles.
  const title = `${a} vs ${b}`;
  const shortsTitle = withShortsTags(title);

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
