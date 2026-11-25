import { ShelfLink } from "./ShelfLink";

export function Header() {
  return (
    <header className="site-header">
      <a className="mark" href="/">
        <span className="mark-book" aria-hidden="true" />
        <span>
          <span className="mark-kicker">Collections</span>
          <span className="mark-name">Open Library Scripts</span>
        </span>
      </a>
      <ShelfLink />
    </header>
  );
}
