"use client";

import { formatAct, formatBattleFilm, type BattleFilm } from "@/lib/battle-film";
import { CopyIcon, DownloadIcon } from "./icons";

export function FilmBoard({ film, onCopied }: { film: BattleFilm; onCopied: (message: string) => void }) {
  async function copyText(label: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      onCopied(label);
    } catch {
      onCopied("Could not copy");
    }
  }

  function downloadFilm() {
    const blob = new Blob([formatBattleFilm(film)], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${film.title}-film.txt`.replace(/\s+/g, "-").toLowerCase();
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="card guide-card" id="film" aria-labelledby="film-title">
      <div className="cardhead" id="film-title">
        03 / STORY FILM
      </div>
      <p className="guide-lead">
        <strong>{film.title}</strong> is {film.clipCount} clips of {film.clipSeconds} seconds, cut together to about{" "}
        {film.minutes} minutes. Each clip has one short line or none. Paste one clip at a time, with the character
        stills attached.
      </p>
      <p className="film-logline">{film.logline}</p>
      <div className="guide-actions">
        <button type="button" className="btn primary btn-icon" onClick={() => void copyText("Copied the full film", formatBattleFilm(film))}>
          <CopyIcon />
          Copy full film
        </button>
        <button type="button" className="btn secondary btn-icon" onClick={downloadFilm}>
          <DownloadIcon />
          Download .txt
        </button>
      </div>
      <div className="film-acts">
        {film.acts.map((act) => (
          <details
            key={act.number}
            className="film-act"
            ref={(node) => {
              if (node && act.number === 1 && node.dataset.primed !== "1") {
                node.open = true;
                node.dataset.primed = "1";
              }
            }}
          >
            <summary>
              <span>
                Act {act.number} · {act.title}
              </span>
              <span>
                {act.clips.length} clips · {act.clips.length * film.clipSeconds}s
              </span>
            </summary>
            <div className="film-act-body">
              <p>{act.purpose}</p>
              <button
                type="button"
                className="btn secondary btn-icon"
                onClick={() => void copyText(`Copied act ${act.number}`, formatAct(act))}
              >
                <CopyIcon />
                Copy act {act.number}
              </button>
              <ol className="ltx-beats">
                {act.clips.map((clip) => (
                  <li key={clip.index} className="ltx-beat">
                    <div className="ltx-beat-top">
                      <strong>
                        Clip {clip.index}/{film.clipCount} · {clip.title}
                      </strong>
                      <span>{clip.seconds}s</span>
                    </div>
                    <p className="film-line">{clip.line ? `${clip.speaker}: “${clip.line}”` : "No dialogue. Action only."}</p>
                    <p>{clip.action}</p>
                    <button
                      type="button"
                      className="btn secondary btn-icon"
                      onClick={() => void copyText(`Copied clip ${clip.index}`, clip.prompt)}
                    >
                      <CopyIcon />
                      Copy clip {clip.index}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
