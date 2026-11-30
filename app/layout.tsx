import type { Metadata } from "next";
import { IBM_Plex_Mono } from "next/font/google";
import localFont from "next/font/local";
import { Analytics } from "./Analytics";
import { Header } from "./Header";
import { Providers } from "./providers";
import "./globals.css";

const googleSans = localFont({
  src: [
    { path: "./fonts/GoogleSans-latin.woff2", weight: "400 700", style: "normal" },
    { path: "./fonts/GoogleSans-latin-italic.woff2", weight: "400 700", style: "italic" },
  ],
  variable: "--font-sans-face",
  display: "swap",
  declarations: [{ prop: "font-family", value: "Google Sans" }],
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
    <html lang="en" className={`${googleSans.variable} ${mono.variable}`}>
      <body>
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
