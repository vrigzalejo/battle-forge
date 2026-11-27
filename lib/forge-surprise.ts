export type Gender = "female" | "male";

export type SurpriseFighters = {
  name1: string;
  gender1: Gender;
  look1: string;
  power1: string;
  name2: string;
  gender2: Gender;
  look2: string;
  power2: string;
  arena: string;
};

const NAMES = [
  "Aether", "Anchor", "Ashen", "Axiom", "Bloom", "Bolt", "Brine", "Cadence", "Cinder", "Circuit",
  "Cobalt", "Comet", "Dagger", "Drift", "Dusk", "Ember", "Fable", "Flux", "Gale", "Gilt",
  "Glint", "Glyph", "Halo", "Harbor", "Haze", "Helix", "Hollow", "Iris", "Ivory", "Jade",
  "Jolt", "Kite", "Knell", "Lumen", "Lynx", "Marrow", "Mirage", "Moss", "Nebula", "Nettle",
  "Nova", "Obsidian", "Omen", "Orbit", "Pearl", "Phase", "Pyre", "Quill", "Ravel", "Rift",
  "Rune", "Sable", "Shard", "Silk", "Solace", "Spark", "Spire", "Stencil", "Surge", "Thorn",
  "Tide", "Torch", "Vellum", "Vesper", "Volt", "Warden", "Wisp", "Wraith", "Zephyr", "Zenith",
] as const;

const ATTITUDES = [
  "cocky", "soft-spoken", "feral", "deadpan", "radiant", "brooding", "playful", "stoic",
  "theatrical", "gentle", "ruthless", "dreamy", "precise", "chaotic", "regal", "scrappy",
] as const;

const ARCHETYPES = [
  "street sorcerer", "sky courier", "bone sculptor", "idol duelist", "mecha wrangler", "shadow tailor",
  "storm monk", "neon cartographer", "glass singer", "scrap alchemist", "pulse dancer", "ruin archivist",
  "gravity chef", "ink samurai", "signal medium", "petal assassin", "clockwork racer", "void gardener",
  "chrome prophet", "tide boxer", "ember couturier", "orbit medic", "myth forger", "glitch poet",
] as const;

const OUTFITS = [
  "a cropped jacket stitched with floating runes",
  "an oversized storm-cloak weighted with glass charms",
  "lacquered ivory plates over black workwear",
  "transparent vinyl armor with heartbeat lights under the skin",
  "oil-stained overalls and a wrench-sword harness",
  "a burning silk trench that sheds ash while moving",
  "matte habit-armor lined with spent shell casings",
  "a hologram hoodie torn into pixel ribbons",
  "crystal-plated streetwear breathing cold fog",
  "white battle couture with gold circuits under the skin",
  "a bioluminescent tracksuit orbited by pet drones",
  "a void hoodie with no visible mouth and liquid-night sleeves",
  "rainbow armor shards that rearrange between blinks",
  "a patched courier coat mapped with weather glyphs",
  "a dancer's ribbon harness trailing solid sound",
  "asphalt-cracked jackets and stone-knuckle wraps",
] as const;

const HAIR = [
  "pink undercut flickering like neon signage",
  "cobalt braids tipped with tiny weather vanes",
  "chalk-white buzzcut edged in gold fracture lines",
  "ash-blonde undercut leaving molten footprints in memory",
  "hair splitting into light beams when smiling",
  "a storm-cloud afro threaded with copper bells",
  "ink-black bob that drips calligraphy mid-spin",
  "silver cornrows ending in tiny orbiting rings",
  "moss-green locs holding seed-glass lanterns",
  "a scarlet topknot wrapped in kite string scars",
  "pearl-white curls that frost the air",
  "circuit-green bangs projecting faint UI reflections",
] as const;

const FACE = [
  "one chrome fang and eyes like broken neon signs",
  "palms scarred with kite-string maps and eyes full of moving weather",
  "a soft face under a cracked golden mask",
  "pixel tears crawling up one cheek",
  "one eye sealed in ice glass",
  "a smile too bright and pupils ringed with spectrum flares",
  "kiln-white eyes and a rosary of spent shells",
  "face half CRT snow, half calm radio host",
  "jaw etched with gold fracture calligraphy",
  "cheekbones dusted in living pollen that sparks",
  "a quiet grin under drizzle of liquid night",
  "goggles reflecting enemy UI and oil freckles",
] as const;

const EXTRAS = [
  "silhouette sharp enough to read at billboard scale",
  "costume locked with premium anime detail and blockbuster material shine",
  "every accessory catching volumetric god-ray sparkles",
  "hands always mid-gesture like a trailer keyframe",
  "boots leaving temporary glyphs on whatever they touch",
  "a floating prop orbiting like a loyal familiar",
  "cape physics that overreacts for sakuga drama",
  "armor seams glowing whenever a finisher charges",
] as const;

const POWER_TEMPLATES = [
  "Writes glowing graffiti that becomes real weapons mid-air",
  "Reels the wind into cutting ribbons that rewrite the path of falling debris",
  "Grows living ivory constructs from impact points that lock opponents mid-strike",
  "Turns sound into solid shock-ribbons {subject} can ride like pink highways",
  "Summons a scrapyard dragon that rebuilds mid-fight from wreckage",
  "Opens mirror-fire portals {subject} can step through and reappear behind foes",
  "Fires silence rounds that erase sound and knock people through walls",
  "Rewinds the last three seconds of anyone {subject} touches, scrubbing their last move",
  "Freezes motion itself into breakable ice sculptures of almost-hits",
  "Deletes matter into clean black circles that snap shut with a clean pop",
  "Splits into seven colorful clones that strike in perfect sync",
  "Commands gravity to kneel, crushing foes into elegant spirals",
  "Infects the arena so walls attack on {possessive} cue",
  "Punches fault lines that chase the opponent like living roads",
  "Turns every dropped object into orbiting blade satellites",
  "Blooms a garden of glass knives that sing while they cut",
  "Stitches shadows into armor that bites back when struck",
  "Conducts lightning through dance steps that paint the arena with timed detonations",
  "Folds paper charms into living paper cranes that divebomb with ink explosions",
  "Brews rain into liquid mirrors that replay an enemy's strongest attack against them",
  "Spins a pocket black hole like a yo-yo that swallows projectiles and spits them back brighter",
  "Threads neon leash-lines through the arena that yank architecture into weaponized orbits",
] as const;

const ARENAS = [
  "A collapsing vertical neon highway ripping apart through storm clouds above a megacity in freefall",
  "A floating bone-and-silk atelier tearing open above a crimson monsoon city",
  "A midnight rooftop concert stage over a city frozen mid-blackout",
  "A flooded underground mall lit by broken luxury billboards",
  "A glass cathedral orbiting above a neon megacity",
  "A collapsing sky-bridge between two rival corporate towers",
  "An empty sports stadium under a blood-orange eclipse",
  "A rainy cyber-monastery hanging from a colossal data antenna",
  "A tide-locked train yard where cars drift sideways through fog",
  "A sunken opera house flooding with bioluminescent koi and broken chandeliers",
  "A desert racetrack carved into a sleeping sand leviathan's back",
  "A library of living maps that rearrange floors mid-fight",
  "A cherry-blossom subway tunnel punching through night sky",
  "A mirrored fashion district where every window becomes a doorway",
  "A mountain pagoda scaffolded with neon construction drones",
  "A harbor of inverted ships raining water upward into a black sun",
] as const;

function pick<T>(items: readonly T[], avoid?: T): T {
  if (items.length === 1) return items[0];
  let choice = items[Math.floor(Math.random() * items.length)];
  if (avoid !== undefined) {
    let guard = 0;
    while (choice === avoid && guard < 8) {
      choice = items[Math.floor(Math.random() * items.length)];
      guard += 1;
    }
  }
  return choice;
}

function pickName(used: Set<string>) {
  const available = NAMES.filter((name) => !used.has(name));
  const pool = available.length > 0 ? available : [...NAMES];
  const name = pick(pool);
  used.add(name);
  return name;
}

export function genderWords(gender: Gender) {
  if (gender === "female") {
    return { label: "female", subject: "she", object: "her", possessive: "her", person: "woman" };
  }
  return { label: "male", subject: "he", object: "him", possessive: "his", person: "man" };
}

export function buildLook(gender: Gender) {
  const { label } = genderWords(gender);
  return `A ${label} ${pick(ATTITUDES)} ${pick(ARCHETYPES)} in ${pick(OUTFITS)}, ${pick(HAIR)}, ${pick(FACE)}, ${pick(EXTRAS)}`;
}

export function buildPower(gender: Gender) {
  const words = genderWords(gender);
  return pick(POWER_TEMPLATES)
    .replaceAll("{subject}", words.subject)
    .replaceAll("{object}", words.object)
    .replaceAll("{possessive}", words.possessive);
}

export function detectGender(look: string): Gender {
  const head = look.trim().slice(0, 48).toLowerCase();
  if (/\bfemale\b|\bwoman\b|\bgirl\b/.test(head)) return "female";
  if (/\bmale\b|\bman\b|\bboy\b/.test(head)) return "male";
  return "female";
}

export function createSurpriseFighters(): SurpriseFighters {
  const used = new Set<string>();
  const femaleFirst = Math.random() < 0.5;
  const gender1: Gender = femaleFirst ? "female" : "male";
  const gender2: Gender = femaleFirst ? "male" : "female";
  const power1 = buildPower(gender1);
  return {
    name1: pickName(used),
    gender1,
    look1: buildLook(gender1),
    power1,
    name2: pickName(used),
    gender2,
    look2: buildLook(gender2),
    power2: buildPower(gender2),
    arena: pick(ARENAS),
  };
}
