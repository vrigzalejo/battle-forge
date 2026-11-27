import type { Metadata } from "next";
import { IBM_Plex_Mono, Sora, Syne } from "next/font/google";
import { Analytics } from "./Analytics";
import { Header } from "./Header";
import { Providers } from "./providers";
import "./globals.css";

const sans = Sora({
  subsets: ["latin"],
  variable: "--font-sans-face",
  display: "swap",
});

const display = Syne({
  subsets: ["latin"],
  variable: "--font-display-face",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono-face",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Battle Forge",
  description: "Original character battle generator for AI filmmaking prompts.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${sans.variable} ${display.variable} ${mono.variable}`}>
        <Providers>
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
        </Providers>
      </body>
    </html>
  );
}
