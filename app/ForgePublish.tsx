"use client";

import { useMemo, useState } from "react";
import { buildForgePost, type ForgePostInput } from "@/lib/forge-post";
import { CopyIcon, ExternalLinkIcon } from "./icons";

type Platform = "youtube" | "shorts" | "instagram" | "tiktok" | "facebook";

const PLATFORMS: { id: Platform; label: string; href: string; tip: string }[] = [
  {
    id: "youtube",
    label: "YouTube",
    href: "https://studio.youtube.com",
    tip: "Best for 16:9 or a longer cut. First line is the title. Everything under it is the description.",
  },
  {
    id: "shorts",
    label: "YouTube Shorts",
    href: "https://studio.youtube.com",
    tip: "Use a 9:16 export under about a minute. Paste this into Title + Description.",
  },
  {
    id: "instagram",
    label: "Instagram Reels",
    href: "https://www.instagram.com/",
    tip: "Upload as a Reel. Set a strong freeze-frame as the cover, then paste the caption.",
  },
  {
    id: "tiktok",
    label: "TikTok",
    href: "https://www.tiktok.com/tiktokstudio/upload",
    tip: "Upload the same 9:16 file. Paste the caption. Turn on any AI-content label if asked.",
  },
  {
    id: "facebook",
    label: "Facebook Reels",
    href: "https://www.facebook.com/reels/create",
    tip: "Upload as a Reel. Use the same caption. Mark it as AI-made if Facebook asks.",
  },
];

export function ForgePublish({
  battle,
  onCopied,
}: {
  battle: ForgePostInput;
  onCopied: (message: string) => void;
}) {
  const [platform, setPlatform] = useState<Platform>("youtube");
  const pack = useMemo(() => buildForgePost(battle), [battle]);

  const active = PLATFORMS.find((item) => item.id === platform) ?? PLATFORMS[0];
  const displayTitle = platform === "shorts" ? pack.shortsTitle : pack.title;
  const text =
    platform === "youtube"
      ? pack.youtube
      : platform === "shorts"
        ? pack.shorts
        : pack.caption;

  async function copyText(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      onCopied(`${label} copied`);
    } catch {
      onCopied("Could not copy");
    }
  }

  return (
    <section className="card guide-card" aria-labelledby="publish-title">
      <div className="cardhead" id="publish-title">
        06 / CUT, POST, AND GROW
      </div>

      <p className="guide-lead">
        After you download the fight, finish it once, then post everywhere with ready-made titles, captions, and
        hashtags.
      </p>

      <ol className="guide-steps publish-prep">
        <li>
          <h3>Export one clean file</h3>
          <p>
            Keep the best take. Trim dead frames. Add music or sound effects in a separate pass. Export{" "}
            <strong>9:16</strong> for Shorts/Reels/TikTok, or <strong>16:9</strong> for regular YouTube.
          </p>
        </li>
        <li>
          <h3>Grab a thumbnail frame</h3>
          <p>
            Pause on the biggest impact or final pose. Save that still. Use it as the cover on every platform when you
            can.
          </p>
        </li>
        <li>
          <h3>Say it was made with AI</h3>
          <p>
            When YouTube, Instagram, TikTok, or Facebook asks about synthetic or AI content, answer yes. Keep the
            characters original.
          </p>
        </li>
      </ol>

      <div className="guide-tabs" role="tablist" aria-label="Posting platform">
        {PLATFORMS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={platform === item.id}
            className={`guide-tab${platform === item.id ? " active" : ""}`}
            onClick={() => setPlatform(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <p className="guide-platform-tip">{active.tip}</p>

      <div className="publish-pack">
        <div className="publish-field">
          <div className="publish-field-head">
            <span>Title</span>
            <button type="button" className="btn secondary btn-icon publish-copy" onClick={() => void copyText(displayTitle, "Title")}>
              <CopyIcon />
              Copy title
            </button>
          </div>
          <p className="publish-text">{displayTitle}</p>
        </div>

        <div className="publish-field">
          <div className="publish-field-head">
            <span>{platform === "youtube" || platform === "shorts" ? "Description / caption pack" : "Caption"}</span>
            <button type="button" className="btn secondary btn-icon publish-copy" onClick={() => void copyText(text, "Post pack")}>
              <CopyIcon />
              Copy all
            </button>
          </div>
          <pre className="publish-pre">{text}</pre>
        </div>

        <div className="publish-field">
          <div className="publish-field-head">
            <span>Hashtags</span>
            <button
              type="button"
              className="btn secondary btn-icon publish-copy"
              onClick={() => void copyText(pack.hashtags, "Hashtags")}
            >
              <CopyIcon />
              Copy hashtags
            </button>
          </div>
          <p className="publish-text">{pack.hashtags}</p>
        </div>
      </div>

      <div className="guide-actions">
        <a className="btn primary btn-icon" href={active.href} target="_blank" rel="noreferrer">
          <ExternalLinkIcon />
          Open {active.label}
        </a>
        <button type="button" className="btn secondary btn-icon" onClick={() => void copyText(text, active.label)}>
          <CopyIcon />
          Copy for {active.label}
        </button>
      </div>

      <div className="guide-tips">
        <p>
          <strong>Do section 05 first:</strong> private preview, cover frame, not made for kids, then Public once. Copy
          the Shorts title and description from this kit when you upload.
        </p>
        <p>
          <strong>YouTube Shorts:</strong> Studio → Create → Upload videos. Paste{" "}
          <code className="inline-code">Name vs Name #animefight #shorts</code>, then the description. If notify is
          greyed out, the video was already made public.
        </p>
        <p>
          <strong>Instagram / TikTok / Facebook:</strong> same 9:16 file and caption. First line punchy; hashtags at the
          end.
        </p>
      </div>
    </section>
  );
}
