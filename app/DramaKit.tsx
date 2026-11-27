"use client";

import { useState } from "react";
import { buildDramaKit } from "@/lib/drama";
import { filmSteps } from "@/lib/film-steps";
import { toolPrompts } from "@/lib/tool-prompts";
import { Tutorial } from "./Tutorial";

function hashTitle(title: string): number {
  let value = 0;
  for (const char of title) value = (value * 33 + char.charCodeAt(0)) >>> 0;
  return value;
}

function firstName(name: string): string {
  const bare = name.replace(/^(Mr|Mrs|Miss|Ms|Sir|Lady|Lord|Colonel|Captain|Dr|Doctor)\.?\s+/i, "");
  return bare.split(" ")[0];
}

function within(line: string, max: number): string {
  if (line.length <= max) return line;
  const cut = line.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return `${(space > 24 ? cut.slice(0, space) : cut).trim()}…`;
}

function openingLine(text: string | null): string | null {
  if (!text) return null;
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return null;
  const shielded = cleaned.replace(/\b(Mr|Mrs|Ms|Sr|Jr|Dr|St)\./g, "$1\u0000");
  const end = shielded.search(/[.!?](\s|$)/);
  const sentence = (end >= 0 ? shielded.slice(0, end + 1) : shielded).replace(/\u0000/g, ".");
  return within(sentence, 180);
}

function watchPromise(mood: string): string {
  const tone = mood.toLowerCase();
  if (tone.includes("romance")) return "A first impression starts to change.";
  if (tone.includes("mystery")) return "A first clue has to be faced in person.";
  if (tone.includes("horror")) return "An ordinary room stops feeling safe.";
  if (tone.includes("fantasy")) return "Another world, close enough to touch.";
  if (tone.includes("western")) return "A choice you can see from across the room.";
  if (tone.includes("science")) return "The future arrives in one ordinary place.";
  return "One look changes the room.";
}

function youtubeTitle(title: string, characters: string[], original = false): string {
  const lead = characters[0] ? firstName(characters[0]) : "";
  const other = characters[1] ? firstName(characters[1]) : "";
  const options = original
    ? [
        title,
        `${title} — four quiet clips`,
        lead ? `${lead}'s choice` : `${title} | a short film`,
        lead && other && lead !== other ? `${lead} and ${other}` : `${title} | one cast`,
      ]
    : [
        `${title}: the first page, in four clips`,
        lead ? `${lead}'s first choice in ${title}` : `${title} in four quiet clips`,
        `${title} — stay for the last look`,
        lead && other && lead !== other ? `${lead} meets ${other} | ${title}` : `${title} | four clips, one cast`,
      ];
  const pick = options[hashTitle(title) % options.length];
  return pick.length <= 100 ? pick : within(title, 100);
}

function hashTag(text: string): string {
  const words = text
    .replace(/['’]/g, "")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean);
  if (words.length === 0) return "";
  return `#${words.map((word) => word[0].toUpperCase() + word.slice(1).toLowerCase()).join("")}`;
}

function moodTag(mood: string): string {
  const tone = mood.toLowerCase();
  if (tone.includes("romance")) return "#Romance";
  if (tone.includes("mystery")) return "#Mystery";
  if (tone.includes("horror")) return "#Horror";
  if (tone.includes("fantasy")) return "#Fantasy";
  if (tone.includes("western")) return "#Western";
  if (tone.includes("science")) return "#ScienceFiction";
  return "#Drama";
}

function youtubeDetails(input: {
  title: string;
  author: string;
  year: number | null;
  mood: string;
  summary: string | null;
  highlight: string | null;
  characters: string[];
}): string {
  const names = input.characters.slice(0, 3).map(firstName).filter(Boolean);
  const cast =
    names.length === 0
      ? "Four clips. One cast."
      : names.length === 1
        ? `${names[0]}, in four clips.`
        : names.length === 2
          ? `${names[0]} and ${names[1]}, in four clips.`
          : `${names[0]}, ${names[1]}, and ${names[2]}, in four clips.`;
  const quote = openingLine(input.highlight);
  const summaryLine = openingLine(input.summary);
  const sameOpening =
    quote !== null && summaryLine !== null && summaryLine.toLowerCase().includes(quote.slice(0, 48).toLowerCase());
  const promise = watchPromise(input.mood);
  const credit = [
    input.author && input.author !== "Unknown author" ? input.author : "",
    input.year ? `first published ${input.year}` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  return [
    quote ? `“${quote.replace(/^["“]|["”]$/g, "")}”` : promise,
    "",
    quote ? `${cast} ${promise}` : cast,
    !sameOpening && summaryLine ? summaryLine : "",
    "",
    credit,
    "",
    [
      "#Kindling",
      "#ShortFilm",
      moodTag(input.mood),
      input.author && input.author !== "Unknown author" ? hashTag(input.author.split(/,| and /)[0]) : "",
      hashTag(input.title),
    ]
      .filter((tag, index, tags) => tag && tags.indexOf(tag) === index)
      .join(" "),
  ]
    .filter((line, index, lines) => line !== "" || (index > 0 && lines[index - 1] !== ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");
}

export function DramaKit({
  title,
  author,
  year,
  mood,
  summary,
  highlight,
  characters,
  places,
  waiting,
  original = false,
}: {
  title: string;
  author: string;
  year: number | null;
  mood: string;
  summary: string | null;
  highlight: string | null;
  characters: string[];
  places: string[];
  waiting: boolean;
  original?: boolean;
}) {
  const kit = buildDramaKit({ title, year, mood, summary: original ? null : summary, highlight: original ? null : highlight, characters, places, original });
  const postTitle = youtubeTitle(title, characters, original);
  const postDetails = youtubeDetails({
    title,
    author: original ? "" : author,
    year: original ? null : year,
    mood,
    summary: original ? null : summary,
    highlight: original ? null : highlight,
    characters,
  });
  const prompts = toolPrompts(kit, postTitle, postDetails);
  const [copied, setCopied] = useState<string | null>(null);

  async function copyText(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied(null);
    }
  }

  return (
    <>
    {original ? null : (
    <details className="drama">
      <summary>Story package</summary>
      <h3>Project</h3>
      <p>{kit.project}</p>
      <h3>Video format</h3>
      <p>{kit.format}</p>
      <h3>Visual style</h3>
      <p>{kit.visual}</p>
      <h3>Character continuity</h3>
      <p>{kit.continuity}</p>
      {kit.cast.length > 0 ? (
        <>
          <ul className="cast">
            {kit.cast.map((person) => (
              <li key={person.name}>
                <strong>{person.name}</strong>
                <span>{person.look}</span>
                <span>{person.posture}</span>
                <span>{person.voice}</span>
                {person.relationship ? <span>{person.relationship}</span> : null}
              </li>
            ))}
          </ul>
          <h3>Story and clips</h3>
          <ol className="clips">
            {kit.scenes.map((scene) => (
              <li key={scene.label}>
                <p className="clip-label">
                  {scene.label} — {scene.title}
                </p>
                <p>
                  <span className="cue">Characters</span>
                  {scene.characters.join(", ")}
                </p>
                <p>
                  <span className="cue">Location</span>
                  {scene.location}
                </p>
                <p>
                  <span className="cue">Shot</span>
                  {scene.shot}
                </p>
                <p>
                  <span className="cue">Action</span>
                  {scene.action}
                </p>
                <p>
                  <span className="cue">Performance</span>
                  {scene.performance}
                </p>
                <p>
                  <span className="cue">Audio</span>
                  {scene.audio}
                </p>
                <p>
                  <span className="cue">Words</span>
                  {scene.line}
                </p>
                <p>
                  <span className="cue">End frame</span>
                  {scene.end}
                </p>
              </li>
            ))}
          </ol>
          <h3>Thumbnail style</h3>
          <p>{kit.thumbnailStyle}</p>
          <h3>Main video thumbnail</h3>
          <p>{kit.mainThumbnail}</p>
          <h3>Clip thumbnails</h3>
          <ol className="clips">
            {kit.clipThumbnails.map((card) => (
              <li key={card.label}>
                <p className="clip-label">{card.label}</p>
                <p>{card.prompt}</p>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <p className="pending">{waiting ? "The cast, clips, and thumbnails fill in once the record arrives." : "No cast is on file, so there is no package yet."}</p>
      )}
      <h3>Edit and audio</h3>
      <p>{kit.edit}</p>
      <h3>YouTube title</h3>
      <p>{postTitle}</p>
      <h3>YouTube details</h3>
      <p className="youtube-details">{postDetails}</p>
    </details>
    )}
    {original ? (
      <section className="tutorial">
        <h2>Make and post the film</h2>
        <Tutorial title={title} prompts={prompts} copied={copied} onCopy={copyText} />
        <button type="button" className="copy-kit" onClick={() => copyText("tutorial", filmSteps(title))}>
          {copied === "tutorial" ? "Copied" : "Copy tutorial"}
        </button>
      </section>
    ) : null}
    </>
  );
}
