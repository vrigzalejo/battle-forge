export type CastNote = {
  name: string;
  look: string;
  posture: string;
  voice: string;
  relationship: string;
};

export type DramaScene = {
  label: string;
  title: string;
  characters: string[];
  location: string;
  shot: string;
  action: string;
  performance: string;
  audio: string;
  line: string;
  end: string;
};

export type ThumbCard = {
  label: string;
  prompt: string;
};

export type DramaKit = {
  project: string;
  format: string;
  visual: string;
  continuity: string;
  cast: CastNote[];
  scenes: DramaScene[];
  thumbnailStyle: string;
  mainThumbnail: string;
  clipThumbnails: ThumbCard[];
  edit: string;
  pack: string;
};

type Period = "early" | "regency" | "victorian" | "early20" | "mid" | "late" | "now";
type Role = "young-woman" | "young-man" | "older-woman" | "older-man";

function periodOf(year: number | null): Period {
  if (year === null) return "regency";
  if (year < 1700) return "early";
  if (year < 1837) return "regency";
  if (year < 1914) return "victorian";
  if (year < 1946) return "early20";
  if (year < 1980) return "mid";
  if (year < 2005) return "late";
  return "now";
}

function eraName(period: Period): string {
  switch (period) {
    case "early":
      return "early historical";
    case "regency":
      return "Regency";
    case "victorian":
      return "Victorian";
    case "early20":
      return "early twentieth-century";
    case "mid":
      return "mid-century";
    case "late":
      return "late twentieth-century";
    default:
      return "present-day";
  }
}

function hashName(name: string): number {
  let value = 0;
  for (const char of name) value = (value * 33 + char.charCodeAt(0)) >>> 0;
  return value;
}

const women = new Set(["elizabeth", "jane", "mary", "lydia", "kitty", "catherine", "charlotte", "caroline", "elinor", "marianne", "margaret", "emma", "harriet", "anne", "fanny", "eleanor", "louisa", "isabella", "sophia", "alice", "helen", "clara", "rose", "edith", "lucy", "susan", "rebecca", "olivia", "amelia"]);
const men = new Set(["fitzwilliam", "george", "charles", "edward", "henry", "john", "william", "thomas", "james", "robert", "michael", "david", "richard", "frank", "arthur", "philip", "harry", "peter", "andrew", "nicholas", "colin", "willoughby"]);

function firstName(name: string): string {
  return name
    .replace(/^(mr|mrs|miss|ms|sir|lady|lord|colonel|captain|dr|doctor)\.?\s+/i, "")
    .split(/\s+/)[0]
    .toLowerCase()
    .replace(/[^a-z]/g, "");
}

function roleOf(name: string): Role {
  if (/^(mrs|madame|lady)\b/i.test(name)) return "older-woman";
  if (/^(miss|ms)\b/i.test(name)) return "young-woman";
  if (/^(mr|mister|sir|lord|colonel|captain|dr|doctor)\b/i.test(name)) return "older-man";
  const first = firstName(name);
  if (women.has(first)) return "young-woman";
  if (men.has(first)) return "young-man";
  return "young-woman";
}

function article(word: string): string {
  return /^[aeiou]/i.test(word) ? "an" : "a";
}

function costume(period: Period, role: Role, hair: string, cloth: string, complexion: string): string {
  const hairLine = `${hair} hair`;
  const clothWord = `${article(cloth)} ${cloth}`;
  if (period === "regency" || period === "early") {
    if (role === "young-woman") return `Young woman with ${hairLine} pinned in a soft Regency updo, ${complexion}, fine brows, an empire-waist ${cloth} muslin gown, a ribbon beneath the bust, short sleeves, and light slippers.`;
    if (role === "older-woman") return `Older woman with ${hairLine} beneath a lace cap, ${complexion}, a high-waisted ${cloth} silk gown, a shawl, and a fuller skirt.`;
    if (role === "older-man") return `Older man with ${hairLine} brushed back, ${complexion}, a lined face, a dark coat, ${clothWord} waistcoat, a white cravat, breeches, and worn boots.`;
    return `Young man with ${hairLine} brushed forward, ${complexion}, clean-shaven, a dark Regency tailcoat, ${clothWord} waistcoat, a high white cravat, breeches, and tall boots.`;
  }
  if (period === "victorian") {
    if (role === "young-woman") return `Young woman with ${hairLine} in a braided updo, ${complexion}, a high-necked ${cloth} day dress, a fitted bodice, a full skirt, and button boots.`;
    if (role === "older-woman") return `Older woman with ${hairLine} under a cap, ${complexion}, a dark ${cloth} gown, a brooch, and a heavy shawl.`;
    if (role === "older-man") return `Older man with ${hairLine} and side whiskers, ${complexion}, a black frock coat, ${clothWord} waistcoat, a watch chain, and a top hat in hand.`;
    return `Young man with ${hairLine} neatly parted, ${complexion}, a fitted dark coat, ${clothWord} waistcoat, a stiff collar, and polished shoes.`;
  }
  if (period === "now" || period === "late") {
    if (role === "young-woman" || role === "older-woman") return `${role === "older-woman" ? "Older woman" : "Young woman"} with ${hairLine} worn down, ${complexion}, ${cloth} everyday clothes, a simple coat, and the same shoes in every clip.`;
    return `${role === "older-man" ? "Older man" : "Young man"} with ${hairLine} cut short, ${complexion}, ${clothWord} shirt and jacket, plain trousers, and the same shoes in every clip.`;
  }
  if (role === "young-woman" || role === "older-woman") return `${role === "older-woman" ? "Older woman" : "Young woman"} with ${hairLine} styled close to the head, ${complexion}, ${clothWord} dress of the period, and a coat that stays the same.`;
  return `${role === "older-man" ? "Older man" : "Young man"} with ${hairLine} cut short, ${complexion}, ${clothWord} suit, a collared shirt, and the same coat in every clip.`;
}

function characterLook(name: string, period: Period): string {
  const hairs = ["dark brown", "black", "auburn", "chestnut", "deep brown", "warm brown"];
  const cloths = ["ivory", "sage", "dusty blue", "warm cream", "muted rose", "slate"];
  const complexions = ["a warm complexion", "a fair complexion", "an olive complexion"];
  const pick = hashName(name);
  return costume(period, roleOf(name), hairs[pick % hairs.length], cloths[pick % cloths.length], complexions[pick % complexions.length]);
}

function fallbackLocation(period: Period): string {
  switch (period) {
    case "early":
      return "a stone hall";
    case "regency":
      return "a country-house drawing room";
    case "victorian":
      return "a parlor with heavy curtains";
    case "early20":
      return "a city room with tall windows";
    case "mid":
      return "a mid-century living room";
    case "late":
      return "a late-century apartment";
    default:
      return "a present-day room";
  }
}

function storyKind(mood: string): "romance" | "mystery" | "horror" | "fantasy" | "western" | "scifi" | "drama" {
  if (mood.includes("mystery")) return "mystery";
  if (mood.includes("horror")) return "horror";
  if (mood.includes("fantasy")) return "fantasy";
  if (mood.includes("western")) return "western";
  if (mood.includes("science")) return "scifi";
  if (mood.includes("romance")) return "romance";
  return "drama";
}

function isRegion(place: string): boolean {
  return /shire$|county|kingdom|province/i.test(place);
}

function storyPlaces(summary: string, listed: string[], period: Period): string[] {
  const text = summary.toLowerCase();
  const mentioned = listed
    .map((place) => ({ place, at: text.indexOf(place.toLowerCase()) }))
    .filter((item) => item.at >= 0)
    .sort((a, b) => a.at - b.at)
    .map((item) => item.place)
    .filter((place) => !isRegion(place));
  if (mentioned.length > 0) return mentioned;
  const towns = listed.filter((place) => !isRegion(place));
  return towns.length > 0 ? towns.slice(0, 1) : [fallbackLocation(period)];
}

function grounds(place: string, period: Period): { room: string; lane: string; path: string; garden: string } {
  if (/^(a|an|the)\s/i.test(place)) {
    return {
      room: place,
      lane: `the lane outside ${place}`,
      path: `a quiet path outside ${place}`,
      garden: `the garden beside ${place}`,
    };
  }
  const lane = period === "now" || period === "late" ? `the street outside ${place}` : `a country lane outside ${place}`;
  const room = period === "victorian" ? "parlor" : period === "now" || period === "late" ? "room" : "drawing room";
  return {
    room: `${place} ${room}`,
    lane,
    path: `a quiet garden path at ${place}`,
    garden: `${place} garden`,
  };
}

function posture(index: number): string {
  if (index === 0) return "Alert eyes. Stands slightly forward, weight subtly on one foot. The eyes often move before the head.";
  if (index === 1) return "Stands a half-step back, shoulders squared, gaze controlled.";
  if (index === 2) return "Observant and composed. Remains beside the lead without drawing focus.";
  return "Kept recognizable, and kept out of the center of the shot.";
}

function voiceFor(name: string): string {
  const role = roleOf(name);
  if (role === "young-woman") return "Clear, quick, slightly guarded voice.";
  if (role === "older-woman") return "Bright, insistent voice.";
  if (role === "older-man") return "Dry, low voice.";
  return "Low, formal, restrained voice.";
}

function spokenNames(names: string[]): string[] {
  const seen = new Set<string>();
  return names.filter((name) => {
    const key = name.toLowerCase();
    if (!name || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function first(name: string): string {
  const bare = name.replace(/^(Mr|Mrs|Miss|Ms|Sir|Lady|Lord|Colonel|Captain|Dr|Doctor)\.?\s+/i, "");
  return bare.split(" ")[0];
}

export function buildDramaKit(input: {
  title: string;
  year: number | null;
  mood: string;
  summary: string | null;
  highlight: string | null;
  characters: string[];
  places?: string[];
}): DramaKit {
  const period = periodOf(input.year);
  const era = eraName(period);
  const mood = input.mood.trim() || "drama";
  const kind = storyKind(mood);
  const tone = kind === "scifi" ? "science fiction" : kind;
  const roster = input.characters.slice(0, 6);
  const lead = roster[0] ? first(roster[0]) : "";
  const other = roster[1] && first(roster[1]) !== lead ? first(roster[1]) : "";
  const aside = roster[2] && first(roster[2]) !== lead && first(roster[2]) !== other ? first(roster[2]) : "";
  const listed = input.places ?? [];
  const home = storyPlaces(input.summary ?? "", listed, period)[0];
  const place = grounds(home, period);
  const unused = listed.filter((item) => !isRegion(item) && item.toLowerCase() !== home.toLowerCase());
  const times = kind === "horror" ? ["dusk", "later that night", "deeper in the night", "dawn"] : kind === "mystery" ? ["night", "later that night", "the next morning", "the next night"] : ["evening", "the next afternoon", "the following morning", "late afternoon, a few days later"];
  const spots = [place.room, place.lane, place.path, place.garden];
  const periodLabel = era === "present-day" ? "present day" : `${era} period`;
  const locations = spots.map((spot, index) => (index === 0 ? `${spot}, ${times[index]}, ${periodLabel}` : `${spot}, ${times[index]}`));

  const project = !lead
    ? `Create a short ${era} ${tone} drama inspired by ${input.title}. Show a choice the camera can see. The emotional story should be clear even with the sound off.`
    : !other
      ? `Create a short ${era} ${tone} drama inspired by ${input.title}. Follow ${lead} through a choice the camera can see. The emotional story should be clear even with the sound off.`
      : kind === "horror"
        ? `Create a short ${era} horror drama inspired by ${input.title}. Follow ${lead} from an ordinary room into a fear the camera can see. The emotional story should be clear even with the sound off.`
        : kind === "mystery"
          ? `Create a short ${era} mystery drama inspired by ${input.title}. Follow ${lead} as a first reading of ${other} becomes something that has to be faced in person. The emotional story should be clear even with the sound off.`
          : kind === "romance"
            ? `Create a short ${era} romance drama inspired by ${input.title}. Follow ${lead} as a first impression of ${other} shifts from curiosity to distrust, then begins to soften. The emotional story should be clear even with the sound off.`
            : `Create a short ${era} ${tone} drama inspired by ${input.title}. Follow ${lead} and ${other} from a first misreading to a last visible change. The emotional story should be clear even with the sound off.`;

  const cast = roster.map((name, index) => ({
    name,
    look: characterLook(name, period),
    posture: posture(index),
    voice: voiceFor(name),
    relationship: index >= 3 ? "Use only if visible in the background." : "",
  }));

  const voiceTone = kind === "romance" ? "calm and lightly ironic" : kind === "horror" ? "quiet" : "quiet and steady";
  const openingLine = input.highlight ? `Voiceover, ${voiceTone}: “${input.highlight}”` : "Dialogue: none.";
  const distant = other ? ` ${other} may appear only distant and out of focus.` : "";
  const titles = kind === "horror"
    ? ["The ordinary room", "The warning", "The private turn", "The last look"]
    : kind === "mystery"
      ? ["The first clue", "A private warning", "The rereading", "The face-to-face"]
      : kind === "romance"
        ? ["First impressions", "A sharp judgment", "The private turn", "A changed understanding"]
        : ["The arrival", "The pressure", "The private turn", "The payoff"];
  const payoffLine = kind === "mystery" ? "I was wrong about what I kept from you." : "I have been mistaken in my judgment of you.";
  const beats = [
    {
      title: titles[0],
      characters: spokenNames([lead, other]),
      shot: "Medium two-shot from across the room. Slow, subtle push-in.",
      action: other
        ? `${lead} notices ${other} at a small gathering. ${other} catches the glance and turns away with formal reserve. ${lead}'s faint curiosity becomes quiet offense.`
        : `${lead} enters and stops, taking in the room before anyone speaks.`,
      performance: "Underplayed expressions. No exaggerated gestures.",
      audio: "Low room murmur and faint gathering ambience. No music yet.",
      line: openingLine,
      end: other ? `End on ${lead} holding the gaze a moment longer.` : `End on ${lead} still in the doorway.`,
      thumb: other
        ? `${lead} notices ${other} across the softly lit ${place.room}. ${lead} looks curious. ${other} looks reserved. Medium two-shot, ${times[0]} light, blurred interior, visual tension between them.`
        : `Close portrait of ${lead} in the softly lit ${place.room}. The face is readable and uneasy. ${times[0]} light, blurred interior, no extra people.`,
    },
    {
      title: titles[1],
      characters: spokenNames(aside ? [lead, aside] : [lead]),
      shot: aside ? "Walking two-shot. The camera tracks gently beside them." : "Walking shot. The camera tracks gently beside the walker.",
      action: aside
        ? `${aside} speaks privately as they walk. ${lead} listens, then glances back.${distant} Only ${lead} and ${aside} are in focus. Do not add anyone else, and do not give ${aside} knowledge this scene has not shown.`
        : `${lead} walks alone and looks back.${distant} Do not add anyone else.`,
      performance: aside ? `${lead}'s interest turns into suspicion. ${aside} stays cautious.` : `${lead}'s interest turns into suspicion.`,
      audio: "Footsteps, light wind, and subdued outdoor ambience.",
      line: aside ? `Dialogue, ${aside} in a low voice: "You may not know the whole of it."` : "Dialogue: none.",
      end: other ? `End on ${lead}'s doubtful look toward ${other}.` : `End on ${lead}'s doubtful look back.`,
      thumb: aside
        ? `${lead} walks with ${aside} along ${place.lane}. ${aside} speaks quietly. ${lead} looks back${other ? ` toward a distant, softly blurred ${other}` : ""}. ${times[1]} light, restrained suspicion, clear faces.`
        : `${lead} walks alone along ${place.lane} and looks back${other ? ` toward a distant, softly blurred ${other}` : ""}. ${times[1]} light, restrained suspicion, a clear face.`,
    },
    {
      title: titles[2],
      characters: spokenNames([lead]),
      shot: `Close-up on ${lead || "the lead"}. Gentle rack focus from the face to the garden behind.`,
      action: `${lead || "The lead"} rereads a folded letter, lowers it, and looks into the distance, reconsidering the earlier judgment. Keep the writing illegible. No visible text.`,
      performance: "Certainty fades into thoughtful doubt. No one else enters the shot.",
      audio: "Paper rustle and a soft breeze. A restrained score begins near the end.",
      line: "Dialogue: none.",
      end: `End on ${lead || "the lead"}'s softened, reflective expression.`,
      thumb: `Close portrait of ${lead || "the lead"} on ${place.path}, holding a folded, unreadable letter. The look is thoughtful. Soft ${times[2]} light, quiet introspection, blurred greenery.`,
    },
    {
      title: titles[3],
      characters: spokenNames([lead, other]),
      shot: "Medium two-shot. Gentle dolly closer.",
      action: other
        ? kind === "horror"
          ? `${other} stops at a distance. They meet each other's eyes and neither steps closer. No embrace.`
          : `${other} approaches and stops at a respectful distance. They meet each other's eyes. ${lead}'s guarded expression softens slightly. ${other} looks sincere but restrained. They share a small, tentative smile. No embrace and no rushed romance.`
        : `${lead} turns back toward the camera and lets the decision show on the face.`,
      performance: other ? "Quiet and emotionally honest. No one rushes the moment." : `${lead} holds the new decision without explaining it.`,
      audio: kind === "horror" ? "Thin ambience. The music thins out." : "Gentle ambience. The music resolves warmly.",
      line: other && kind !== "horror" ? `Dialogue, ${other}, quietly: "${payoffLine}"` : "Dialogue: none.",
      end: other ? (kind === "horror" ? "End on the held look between them." : "End with them facing one another in a hopeful pause.") : `End on ${lead}'s decision, still unspoken.`,
      thumb: other
        ? `${lead} and ${other} face each other in ${place.garden}. Their expressions are cautious${kind === "horror" ? " and unsettled" : " but softer"}. They stand close enough to suggest a change without touching. ${times[3]} light, clear faces, the locked costumes.`
        : `${lead} stands in ${place.garden}, the decision visible on the face. ${times[3]} light, a clear portrait, no extra people.`,
    },
  ];

  const scenes: DramaScene[] = roster.length
    ? beats.map((item, index) => ({
        label: `Clip ${index + 1}`,
        title: item.title,
        characters: item.characters,
        location: locations[index],
        shot: item.shot,
        action: item.action,
        performance: item.performance,
        audio: item.audio,
        line: item.line,
        end: item.end,
      }))
    : [];

  const clipThumbnails: ThumbCard[] = roster.length
    ? beats.map((item, index) => ({
        label: `Clip thumbnail ${index + 1} — ${item.title}`,
        prompt: item.thumb,
      }))
    : [];

  const stayed = `This short stays at ${home}.`;
  const heldBack = unused.length ? ` Do not move the story to ${unused.slice(0, 6).join(", ")}.` : "";
  const modernBan = period === "now" || period === "late" ? "" : " No modern objects or modern hairstyles.";
  const fantasyBan = kind === "fantasy" ? "" : " No fantasy creatures or magical effects.";
  const format = "Four clips, about 8 seconds each; approximately 32 seconds total. Generate each clip as a separate shot and edit them in order. Aspect ratio: 9:16 vertical for mobile, or 16:9 widescreen. One continuous shot per clip. Keep each clip in one location. Naturalistic drama, restrained performances, readable faces and gestures.";
  const visual = `${era} setting, ${tone} drama. Muted blue, cream, sage, and warm brown palette. Soft natural light, shallow depth of field, subtle 35mm film texture, realistic skin and fabric, elegant but lived-in locations. Feeling is carried by glances, posture, and small changes in expression.${modernBan}${fantasyBan} No visible text, subtitles, captions, logos, watermarks, or title cards.`;
  const continuity = `Use the same recognizable face, age, hair, and base costume for each character in every clip where they appear. Do not add or substitute characters. Change clothes only when a clip says the occasion has changed. ${stayed}${heldBack}`;
  const thumbnailStyle = `Create polished cinematic key art for this ${tone} drama. Match the locked character designs, faces, hairstyles, costumes, muted palette, soft natural light, shallow focus, and subtle 35mm texture. Strong, readable expressions at a small size. Simple composition with clear separation between faces and background. No text, letters, captions, logos, or watermarks. Do not invent extra characters. A thumbnail may be a composed still, and it must look like the same production as the video.`;
  const mainThumbnail = other
    ? `Aspect ratio: make a 9:16 vertical version and a 16:9 widescreen version if available. ${lead} is in the foreground, face clearly visible, looking thoughtful and slightly wounded. ${other} stands behind at a respectful distance, partly turned toward ${lead} but looking guarded. They are in the softly blurred ${place.room} with warm window light. Expressive eyes, the locked costumes, uncluttered composition. Leave some quiet background space near the upper edge, but do not add text.`
    : `Aspect ratio: make a 9:16 vertical version and a 16:9 widescreen version if available. ${lead || "The lead"} is in the foreground, face clearly visible, looking thoughtful. The softly blurred ${place.room} sits behind, with warm window light. Leave quiet space near the upper edge. Do not add text or extra people.`;
  const edit = "Place clips in this order: 1, 2, 3, 4. Use gentle one-second dissolves between clips. Keep natural ambience underneath the whole film. Begin music late in clip 3 and let it resolve in clip 4. Aim for a finished duration of about 32 seconds, plus transitions if needed.";

  const pack = [
    `${input.title} — AI drama video package`.toUpperCase(),
    "",
    "PROJECT",
    project,
    "",
    "VIDEO FORMAT",
    format,
    "",
    "VISUAL STYLE",
    visual,
    "",
    "CHARACTER CONTINUITY — LOCKED DESIGNS",
    continuity,
    "",
    ...cast.flatMap((person) => [person.name.toUpperCase(), [person.look, person.posture, person.voice, person.relationship].filter(Boolean).join(" "), ""]),
    "STORY AND CLIPS",
    "",
    ...scenes.flatMap((scene) => [
      `${scene.label} — ${scene.title}`.toUpperCase(),
      `Characters: ${scene.characters.join(" and ")}.`,
      `Location: ${scene.location}.`,
      `Shot: ${scene.shot}`,
      `Action: ${scene.action}`,
      `Performance: ${scene.performance}`,
      `Audio: ${scene.audio}`,
      scene.line,
      scene.end,
      "",
    ]),
    "THUMBNAIL STYLE — MATCH THE VIDEO",
    thumbnailStyle,
    "",
    "MAIN VIDEO THUMBNAIL",
    mainThumbnail,
    "",
    ...clipThumbnails.flatMap((card) => [card.label.toUpperCase(), card.prompt, ""]),
    "EDIT AND AUDIO",
    edit,
  ]
    .join("\n")
    .trim();

  return { project, format, visual, continuity, cast, scenes, thumbnailStyle, mainThumbnail, clipThumbnails, edit, pack };
}
