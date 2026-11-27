import type { GuideLine, Piece } from "@/lib/film-steps";
import { filmGuide } from "@/lib/film-steps";
import type { ToolPrompts } from "@/lib/tool-prompts";

function Line({ line }: { line: GuideLine }) {
  return (
    <p className={line.say ? "say" : undefined}>
      {line.pieces.map((piece, index) => (
        <PieceView key={index} piece={piece} />
      ))}
    </p>
  );
}

function PieceView({ piece }: { piece: Piece }) {
  if (typeof piece === "string") return piece;
  return (
    <a href={piece.href} target="_blank" rel="noreferrer">
      {piece.label}
    </a>
  );
}

function Prompt({
  label,
  text,
  copied,
  onCopy,
}: {
  label: string;
  text: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="prompt-block">
      <p className="prompt">{text}</p>
      <button type="button" className="copy-kit" onClick={onCopy}>
        {copied ? "Copied" : label}
      </button>
    </div>
  );
}

export function Tutorial({
  title,
  prompts,
  copied,
  onCopy,
}: {
  title: string;
  prompts: ToolPrompts;
  copied: string | null;
  onCopy: (id: string, text: string) => void;
}) {
  const guide = filmGuide(title);

  return (
    <div className="tutorial-body">
      {guide.intro.map((line, index) => (
        <Line key={index} line={line} />
      ))}
      <ol>
        {guide.steps.map((step) => (
          <li key={step.title}>
            <h3>{step.title}</h3>
            {step.lines.map((line, index) => (
              <Line key={index} line={line} />
            ))}
            {step.title === "ChatGPT" ? (
              <Prompt label="Copy for ChatGPT" text={prompts.still} copied={copied === "still"} onCopy={() => onCopy("still", prompts.still)} />
            ) : null}
            {step.title === "Google Flow" ? (
              <>
                {prompts.portraits.map((portrait) => (
                  <Prompt
                    key={portrait.label}
                    label={`Copy ${portrait.label}`}
                    text={portrait.prompt}
                    copied={copied === portrait.label}
                    onCopy={() => onCopy(portrait.label, portrait.prompt)}
                  />
                ))}
                <Prompt label="Copy cover prompt" text={prompts.cover} copied={copied === "cover"} onCopy={() => onCopy("cover", prompts.cover)} />
                {prompts.clips.map((clip) => (
                  <Prompt
                    key={clip.label}
                    label={`Copy ${clip.label}`}
                    text={clip.prompt}
                    copied={copied === clip.label}
                    onCopy={() => onCopy(clip.label, clip.prompt)}
                  />
                ))}
              </>
            ) : null}
            {step.title === "YouTube" ? (
              <Prompt label="Copy for YouTube" text={prompts.youtube} copied={copied === "youtube"} onCopy={() => onCopy("youtube", prompts.youtube)} />
            ) : null}
            {step.title === "Facebook" || step.title === "Instagram" || step.title === "TikTok" ? (
              <Prompt label="Copy caption" text={prompts.caption} copied={copied === step.title} onCopy={() => onCopy(step.title, prompts.caption)} />
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
