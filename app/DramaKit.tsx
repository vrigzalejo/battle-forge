"use client";

import { useState } from "react";
import { buildDramaKit } from "@/lib/drama";

export function DramaKit({
  title,
  year,
  mood,
  summary,
  highlight,
  characters,
  places,
  waiting,
}: {
  title: string;
  year: number | null;
  mood: string;
  summary: string | null;
  highlight: string | null;
  characters: string[];
  places: string[];
  waiting: boolean;
}) {
  const kit = buildDramaKit({ title, year, mood, summary, highlight, characters, places });
  const [copied, setCopied] = useState(false);

  async function copyPack() {
    try {
      await navigator.clipboard.writeText(kit.pack);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <details className="drama">
      <summary>OpenArt package</summary>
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
      <button type="button" className="copy-kit" onClick={copyPack}>
        {copied ? "Copied" : "Copy for OpenArt"}
      </button>
    </details>
  );
}
