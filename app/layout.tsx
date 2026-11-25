import type { Metadata } from "next";
import { Figtree, Fraunces } from "next/font/google";
import { Analytics } from "./Analytics";
import { Header } from "./Header";
import "./globals.css";

const sans = Figtree({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Open Library Scripts",
  description: "Collections of Pocket Books paperbacks, gathered from Open Library.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${sans.variable} ${display.variable}`}>
        <Header />
        {children}
        <footer className="site-footer">
          <p>
            © {new Date().getFullYear()}{" "}
            <a href="https://www.brigidoalejo.com/" target="_blank" rel="noreferrer">
              Brigido Alejo
            </a>
          </p>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
