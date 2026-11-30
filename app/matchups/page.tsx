import { Suspense } from "react";
import { MatchupsPage } from "./MatchupsPage";

export default function Page() {
  return (
    <Suspense
      fallback={
        <main className="library">
          <p className="note">Loading matchups…</p>
        </main>
      }
    >
      <MatchupsPage />
    </Suspense>
  );
}
