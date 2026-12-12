"use client";

import { useEffect, useRef, useState } from "react";
import DownloadPolicyLinks from "./DownloadPolicyLinks";
import DuckScene from "./DuckScene";
import { MockBar } from "./MockLanding";
import UpdatesSignup from "./UpdatesSignup";
import "./editions.css";
import "./quiet.css";
import "./mocks.css";

const download = "https://github.com/utsavanand/duckterm/releases/latest/download/DuckTeams-macos-arm64.zip";
const guide = "https://github.com/utsavanand/duckterm#install";
const editions = [
  { id: "duckteams", name: "DuckTeams", purpose: "Agents and code review", lead: ["Run coding agents side by side,", "and review what they change."], note: "Download, unzip, open." },
  { id: "duckworks", name: "DuckWorks", purpose: "Agent fleet", lead: ["Run and monitor agents across", "local and remote workspaces."], note: "Same app. Settings → Get DuckWorks." },
];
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
const pages = ["Home", ...chapters.map(chapter => chapter.title), "Details"];

export default function MockD() {
  const [current, setCurrent] = useState(0);
  const clips = useRef<(HTMLVideoElement | null)[]>([]);

  // Each page is one screen; the page in view drives the pager and the one clip that plays.
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setCurrent(Number((entry.target as HTMLElement).dataset.page));
    }, { threshold: 0.55 });
    document.querySelectorAll("[data-page]").forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    clips.current.forEach((clip, index) => {
      if (!clip) return;
      if (current === index + 1) void clip.play().catch(() => {}); else clip.pause();
    });
  }, [current]);
  const go = (index: number) => document.querySelector(`[data-page="${index}"]`)?.scrollIntoView({ block: "start" });

  return <div className="ed-page q-page m-d">
    <a className="ed-skip" href="#main">Skip to content</a>
    <main id="main">
      <section className="md-page md-hero q-width" data-page={0} aria-label="DuckTeams">
        <header className="q-nav">
          <div className="ed-brand-group"><a href="/" className="ed-brand"><img src="/duckmark.svg" alt="" width="22" height="22"/>DuckTeams</a><a className="ed-maker" href="https://utsava.xyz">Made by Utsav</a></div>
          <nav aria-label="Site"><a href="https://github.com/utsavanand/duckterm#readme">Docs</a><a href="https://github.com/utsavanand/duckterm">GitHub</a></nav>
        </header>
        <h1 className="m-motto md-motto">Your software factory, on Open Stack,<span>with autonomy on a dial.</span></h1>
        <figure className="md-frame">
          <svg className="mb-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <line x1="14" y1="11" x2="40" y2="36"/><line x1="86" y1="11" x2="62" y2="34"/><line x1="86" y1="89" x2="62" y2="66"/>
          </svg>
          <span className="md-note md-tl">DuckTeams<br/>agents and code review</span>
          <button type="button" className="md-note md-tr" onClick={() => go(1)}>See it in action ↓</button>
          <span className="md-note md-br">DuckWorks<br/>agent fleet</span>
          <figcaption className="md-note md-bl">[ fig. 1 — the team ]</figcaption>
          <DuckScene/>
        </figure>
        <div className="md-editions">
          {editions.map(edition => <section key={edition.id} aria-labelledby={`d-${edition.id}`}>
            <h2 id={`d-${edition.id}`} className="md-name">{edition.name}<span className="q-label">{edition.purpose}</span></h2>
            <p className="md-lead">{edition.lead.map(line => <span key={line}>{line}</span>)}</p>
            <div className="md-act"><a className="ed-primary" href={download}>Download for Mac</a><span className="q-label">{edition.note}</span></div>
          </section>)}
        </div>
      </section>

      {chapters.map((chapter, index) => <section key={chapter.title} className="md-page md-chapter q-width" data-page={index + 1} aria-labelledby={`chapter-${index}`}>
        <div>
          <p className="q-label">{String(index + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}</p>
          <h2 id={`chapter-${index}`}>{chapter.title}</h2>
          <p className="q-line">{chapter.line}</p>
        </div>
        <figure>
          <video ref={node => { clips.current[index] = node; }} muted loop playsInline preload="none" poster="/duckterm-dashboard-poster.jpg" src={`/duckterm-dashboard.mp4#t=${chapter.at}`} aria-label={`${chapter.title}: recording of the desktop app`}/>
          <figcaption className="q-label q-standin">Stand-in recording. Each chapter gets its own clip.</figcaption>
        </figure>
      </section>)}

      <section className="md-page md-end q-width" data-page={pages.length - 1} aria-label="Details">
        <dl className="q-facts">
          <div><dt>Works with</dt><dd>Claude Code, Codex, Copilot, OpenCode, or any command.</dd></div>
          <div><dt>Compare</dt><dd><details><summary>DuckTeams and DuckWorks</summary>
            <table className="q-table"><thead><tr><th scope="col"><span className="ed-sr">Capability</span></th><th scope="col">DuckTeams</th><th scope="col">DuckWorks</th></tr></thead>
              <tbody>{compare.map(([name, teams, works]) => <tr key={name}><th scope="row">{name}</th><td>{teams ? "✓" : "—"}</td><td>{works ? "✓" : "—"}</td></tr>)}</tbody>
            </table></details></dd></div>
          <div><dt>Install</dt><dd>macOS 13+, Apple silicon. Download, unzip, open. <a href={guide}>Guide</a></dd></div>
          <div><dt>iPhone</dt><dd>Ducky shows your agents’ status. Invite-only for now.</dd></div>
          <div><dt>Updates</dt><dd><details><summary>Email me updates</summary><UpdatesSignup/></details></dd></div>
        </dl>
        <footer className="q-footer"><span>Source available · <a href="https://github.com/utsavanand/duckterm/blob/main/LICENSE">FSL-1.1-MIT</a></span><DownloadPolicyLinks/></footer>
      </section>
    </main>
    <nav className="md-pager" aria-label="Pages">{pages.map((name, index) => <button key={name} type="button" aria-label={name} aria-current={current === index ? "true" : undefined} onClick={() => go(index)}/>)}</nav>
    <MockBar variant="d"/>
  </div>;
}
