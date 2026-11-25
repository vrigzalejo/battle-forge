import type { Metadata } from "next";
import { ShelfBoard } from "./ShelfBoard";

export const metadata: Metadata = {
  title: "My shelf · Open Library Scripts",
  description: "Pocket books you kept from the collections.",
};

export default function ShelfPage() {
  return (
    <main>
      <section className="intro">
        <h1>My shelf</h1>
        <p>Pocket books you kept on this browser. Nothing is sent anywhere.</p>
      </section>
      <ShelfBoard />
    </main>
  );
}
