import { Suspense } from "react";
import { BattleForge } from "./BattleForge";

export default function HomePage() {
  return (
    <Suspense fallback={<main className="wrap"><p className="note">Loading forge…</p></main>}>
      <BattleForge />
    </Suspense>
  );
}
