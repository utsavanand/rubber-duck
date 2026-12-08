export type DownloadEdition = "code" | "full";

// Both editions are one app now. Pages cached from before the change still
// post "code" or "full"; either gets the same file. A request can select an
// edition, never a host, path, version, or arbitrary URL.
const app = { name: "DuckTeams", bundle: "DuckTeams.app", url: "https://github.com/utsavanand/duckterm/releases/latest/download/DuckTeams-macos-arm64.zip" } as const;
const downloads = { code: { edition: "code", ...app }, full: { edition: "full", ...app } } as const;

export function publicDownload(edition: unknown) {
  return edition === "code" || edition === "full" ? downloads[edition] : null;
}
