"use client";

import { CopyIcon, ExternalLinkIcon } from "./icons";

const CHANNEL = {
  name: "Battle Forge",
  handle: "@battleforgeoc",
  about: [
    "Original characters. Impossible clashes.",
    "",
    "Build two fighters. Break the arena. Generate a battle people can’t scroll past — then make the film.",
  ].join("\n"),
};

export function ChannelBranding({ onCopied }: { onCopied: (message: string) => void }) {
  async function copyText(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      onCopied(`${label} copied`);
    } catch {
      onCopied("Could not copy");
    }
  }

  return (
    <section className="card guide-card" aria-labelledby="branding-title">
      <div className="cardhead" id="branding-title">
        07 / SET UP YOUR YOUTUBE CHANNEL
      </div>

      <p className="guide-lead">
        Brand the channel once, then every Battle Forge upload looks like it belongs there. Use the files in the{" "}
        <code className="inline-code">branding</code> folder.
      </p>

      <div className="guide-actions">
        <a className="btn primary btn-icon" href="https://studio.youtube.com" target="_blank" rel="noreferrer">
          <ExternalLinkIcon />
          Open YouTube Studio
        </a>
        <button type="button" className="btn secondary btn-icon" onClick={() => void copyText(CHANNEL.name, "Channel name")}>
          <CopyIcon />
          Copy channel name
        </button>
      </div>

      <div className="publish-pack branding-pack">
        <div className="publish-field">
          <div className="publish-field-head">
            <span>Channel name</span>
            <button
              type="button"
              className="btn secondary btn-icon publish-copy"
              onClick={() => void copyText(CHANNEL.name, "Channel name")}
            >
              <CopyIcon />
              Copy
            </button>
          </div>
          <p className="publish-text">{CHANNEL.name}</p>
        </div>

        <div className="publish-field">
          <div className="publish-field-head">
            <span>Handle</span>
            <button
              type="button"
              className="btn secondary btn-icon publish-copy"
              onClick={() => void copyText(CHANNEL.handle, "Handle")}
            >
              <CopyIcon />
              Copy
            </button>
          </div>
          <p className="publish-text">{CHANNEL.handle}</p>
        </div>

        <div className="publish-field">
          <div className="publish-field-head">
            <span>About / description</span>
            <button
              type="button"
              className="btn secondary btn-icon publish-copy"
              onClick={() => void copyText(CHANNEL.about, "About")}
            >
              <CopyIcon />
              Copy
            </button>
          </div>
          <pre className="publish-pre">{CHANNEL.about}</pre>
        </div>
      </div>

      <ol className="guide-steps">
        <li>
          <h3>Create the channel</h3>
          <p>
            On YouTube, open your profile picture → <strong>Settings</strong> → <strong>Create a new channel</strong>.
            Rough name and picture are fine for now. If you already have a channel, skip ahead to Studio.
          </p>
        </li>
        <li>
          <h3>Add name, handle, and about</h3>
          <p>
            In <a href="https://studio.youtube.com" target="_blank" rel="noreferrer">YouTube Studio</a>, open{" "}
            <strong>Customization</strong> → <strong>Profile</strong>. Paste the channel name, handle, and about text
            above, then <strong>Publish</strong>.
          </p>
          <p>
            If <strong>@battleforgeoc</strong> is taken, add a number or underscore once, then leave it alone.
          </p>
        </li>
        <li>
          <h3>Upload the profile picture</h3>
          <p>
            Still on <strong>Profile</strong>, choose <strong>Change</strong> next to the picture. Upload{" "}
            <code className="inline-code">branding/youtube-profile.jpg</code>. Crop as a circle and keep the BF crest
            centered. Click <strong>Done</strong>, then <strong>Publish</strong>.
          </p>
        </li>
        <li>
          <h3>Upload the banner</h3>
          <p>
            Choose <strong>Change</strong> next to the banner. Upload{" "}
            <code className="inline-code">branding/youtube-banner.jpg</code>. Check computer, mobile, and TV previews so{" "}
            <strong>BATTLE FORGE</strong> stays in the safe center. Click <strong>Done</strong>, then{" "}
            <strong>Publish</strong>.
          </p>
        </li>
        <li>
          <h3>Add the video watermark</h3>
          <p>
            Open <strong>Customization</strong> → <strong>Branding</strong>. Upload{" "}
            <code className="inline-code">branding/youtube-watermark.png</code>. Keep it small in a corner that stays
            clear over fight action.
          </p>
        </li>
        <li>
          <h3>You’re ready to post</h3>
          <p>
            Next uploads can use the title and caption kit above. When YouTube asks about AI or synthetic media, answer
            yes.
          </p>
        </li>
      </ol>

      <div className="guide-tips">
        <p>
          <strong>Files:</strong> profile → <code className="inline-code">youtube-profile.jpg</code>, banner →{" "}
          <code className="inline-code">youtube-banner.jpg</code>, watermark →{" "}
          <code className="inline-code">youtube-watermark.png</code>.
        </p>
        <p>
          <strong>Tip:</strong> You can change the channel name and handle only a couple of times in 14 days, so lock
          them in once they look right.
        </p>
      </div>
    </section>
  );
}
