import { Suspense } from "react";
import { CharactersPage } from "./CharactersPage";

export default function Page() {
  return (
    <Suspense
      fallback={
        <main className="library">
          <p className="note">Loading characters…</p>
        </main>
      }
    >
      <CharactersPage />
    </Suspense>
  );
}
