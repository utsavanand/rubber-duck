import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
// The desktop app's own font files (web/src/fonts), so the site and the app render the same type.
const geist = localFont({ src: "./fonts/Geist-Variable.woff2", weight: "100 900", variable: "--font-geist", display: "swap" });
const geistMono = localFont({ src: "./fonts/GeistMono-Variable.woff2", weight: "100 900", variable: "--font-geist-mono", display: "swap" });
const interTight = localFont({ src: "./fonts/InterTight-Variable.woff2", weight: "100 900", variable: "--font-inter-tight", display: "swap" });
const title = "DuckTeams and DuckWorks — Coding agents, together";
const description = "Download DuckTeams for coding agent teams, or DuckWorks for Oracle and remote workspaces. Two separate Mac apps, each with its own workspace.";
export const metadata: Metadata = {
  metadataBase: new URL("https://duckworks.utsava.dev"),
  title, description, alternates: { canonical: "/" },
  openGraph: { title, description, type: "website", url: "https://duckworks.utsava.dev", siteName: "DuckTeams" },
  twitter: { card: "summary_large_image", title, description },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={`${geist.variable} ${geistMono.variable} ${interTight.variable}`}><body>{children}</body></html>;
}
