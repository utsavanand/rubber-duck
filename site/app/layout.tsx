import type { Metadata } from "next";
import "./globals.css";
const title = "DuckTeams — One place for your coding agents";
const description = "Run Claude Code, Codex, and other coding agents side by side. Keep terminals, conversations, and project context together in DuckTeams.";
export const metadata: Metadata = {
  metadataBase: new URL("https://duckteams.utsava.dev"),
  title, description, alternates: { canonical: "/" },
  openGraph: { title, description, type: "website", url: "https://duckteams.utsava.dev", siteName: "DuckTeams" },
  twitter: { card: "summary_large_image", title, description },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
