"use client";

import { useEffect, useRef, useState } from "react";
import DownloadPolicyLinks from "./DownloadPolicyLinks";
import UpdatesSignup from "./UpdatesSignup";
import "./editions.css";
import "./quiet.css";

const download = "https://github.com/utsavanand/duckterm/releases/latest/download/DuckTeams-macos-arm64.zip";
const guide = "https://github.com/utsavanand/duckterm#install";

// Each chapter is one thing a person does, in the order they would do it.
// The clips are stand-ins cut from the existing recording until each is recorded.
const chapters = [
  { title: "Start an agent", line: "Pick a project and a coding agent. It gets its own terminal.", at: 2 },
  { title: "Agents ask each other", line: "One agent sends a question to another’s inbox and carries on when the answer lands.", at: 12 },
  { title: "Fork, then merge back", line: "Split an agent to try something. Merge what it learned into the original.", at: 22 },
  { title: "Review the change", line: "Read the diff and the pull request beside the agent that wrote it.", at: 32 },
];
const compare = [
  ["Terminal, Shell, Messages, folders", true, true],
  ["Inbox, checkpoints, handoff, artifacts", true, true],
  ["Files, Git changes, PR review", true, true],
  ["Oracle", false, true],
  ["Remote workspaces", false, true],
] as const;

export default function QuietLanding() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const clips = useRef<(HTMLVideoElement | null)[]>([]);

  // duckterm.dev/#action opens the panel, so the walkthrough can be linked to.
  useEffect(() => { if (window.location.hash === "#action") setOpen(true); }, []);
  useEffect(() => {
    if (!open) return;
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    const from = opener.current;
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = ""; from?.focus(); };
  }, [open]);

  // Only the chapter in view plays, so four videos never decode at once.
  useEffect(() => {
    if (!open) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const index = Number((entry.target as HTMLElement).dataset.index);
        if (entry.isIntersecting) setCurrent(index);
      }
    }, { root: panel.current, threshold: 0.6 });
    panel.current?.querySelectorAll("[data-index]").forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [open]);
  useEffect(() => {
    clips.current.forEach((clip, index) => {
      if (!clip) return;
      if (open && index === current) void clip.play().catch(() => {}); else clip.pause();
    });
  }, [open, current]);

  const go = (index: number) => panel.current?.querySelector(`[data-index="${index}"]`)?.scrollIntoView({ block: "start" });

  return <div className="ed-page q-page">
    <a className="ed-skip" href="#main">Skip to content</a>
    <header className="q-width q-nav">
      <a href="/" className="ed-brand"><img src="/duckmark.svg" alt="" width="22" height="22"/>DuckTeams</a>
      <nav aria-label="Site"><a href="https://github.com/utsavanand/duckterm#readme">Docs</a><a href="https://github.com/utsavanand/duckterm">GitHub</a></nav>
    </header>
    <main id="main" className="q-width">
      <section className="q-hero">
        <h1>Run coding agents side by side.<span>Review what they change.</span></h1>
        <div className="q-actions">
          <a className="ed-primary" href={download}>Download for Mac</a>
          <button ref={opener} type="button" className="q-link" onClick={() => setOpen(true)} aria-haspopup="dialog">See it in action <span aria-hidden="true">→</span></button>
        </div>
        <p className="q-label">macOS 13+ · Apple silicon · Free</p>
      </section>
      <dl className="q-facts">
        <div><dt>Works with</dt><dd>Claude Code, Codex, Copilot, OpenCode, or any command.</dd></div>
        <div><dt>Editions</dt><dd>One app. DuckWorks adds Oracle and remote workspaces; turn it on in Settings.{" "}
          <details><summary>Compare</summary>
            <table className="q-table"><thead><tr><th scope="col"><span className="ed-sr">Capability</span></th><th scope="col">DuckTeams</th><th scope="col">DuckWorks</th></tr></thead>
              <tbody>{compare.map(([name, teams, works]) => <tr key={name}><th scope="row">{name}</th><td>{teams ? "✓" : "—"}</td><td>{works ? "✓" : "—"}</td></tr>)}</tbody>
            </table>
          </details></dd></div>
        <div><dt>Install</dt><dd>Download, unzip, open. <a href={guide}>Guide</a></dd></div>
        <div><dt>iPhone</dt><dd>Ducky shows your agents’ status. Invite-only for now.</dd></div>
        <div><dt>Updates</dt><dd><details><summary>Email me updates</summary><UpdatesSignup/></details></dd></div>
      </dl>
    </main>
    <footer className="q-width q-footer"><span>Made by <a href="https://utsava.xyz">Utsav</a> · <a href="https://github.com/utsavanand/duckterm/blob/main/LICENSE">FSL-1.1-MIT</a></span><DownloadPolicyLinks/></footer>

    <div className="q-scrim" data-open={open} onClick={() => setOpen(false)} aria-hidden="true"/>
    <aside ref={panel} className="q-panel" data-open={open} role="dialog" aria-modal="true" aria-label="DuckTeams in action" tabIndex={-1} inert={!open}>
      <header className="q-panel-head">
        <span className="q-label">In action</span>
        <ol>{chapters.map((chapter, index) => <li key={chapter.title}><button type="button" aria-current={current === index ? "step" : undefined} onClick={() => go(index)}>{chapter.title}</button></li>)}</ol>
        <button type="button" className="q-close" onClick={() => setOpen(false)}>Close</button>
      </header>
      {chapters.map((chapter, index) => <section key={chapter.title} className="q-chapter" data-index={index}>
        <p className="q-label">{String(index + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}</p>
        <h2>{chapter.title}</h2>
        <p className="q-line">{chapter.line}</p>
        <video ref={node => { clips.current[index] = node; }} muted loop playsInline preload="none" poster="/duckterm-dashboard-poster.jpg" src={`/duckterm-dashboard.mp4#t=${chapter.at}`} aria-label={`${chapter.title}: recording of the desktop app`}/>
        <p className="q-label q-standin">Stand-in recording. Each chapter gets its own clip.</p>
      </section>)}
    </aside>
  </div>;
}
