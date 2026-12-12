import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
// The desktop app's own font files (web/src/fonts), so the site and the app render the same type.
const geist = localFont({ src: "./fonts/Geist-Variable.woff2", weight: "100 900", variable: "--font-geist", display: "swap" });
const geistMono = localFont({ src: "./fonts/GeistMono-Variable.woff2", weight: "100 900", variable: "--font-geist-mono", display: "swap" });
const title = "DuckTeams — One place for your coding agents";
const description = "Run Claude Code, Codex, and other coding agents side by side. Keep terminals, conversations, and project context together in DuckTeams.";
export const metadata: Metadata = {
  metadataBase: new URL("https://duckteams.utsava.dev"),
  title, description, alternates: { canonical: "/" },
  openGraph: { title, description, type: "website", url: "https://duckteams.utsava.dev", siteName: "DuckTeams" },
  twitter: { card: "summary_large_image", title, description },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={`${geist.variable} ${geistMono.variable}`}><body>{children}</body></html>;
}
