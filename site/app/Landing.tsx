"use client";

import { useEffect, useState } from "react";
import DownloadPolicyLinks from "./DownloadPolicyLinks";
import DuckScene from "./DuckScene";
import UpdatesSignup from "./UpdatesSignup";
import "./editions.css";
import "./quiet.css";
import "./landing.css";

const guide = "https://github.com/utsavanand/duckterm#install";
const editions = [
  { id: "duckteams", name: "DuckTeams", purpose: "Agent teams", lead: "Run a team of coding agents that work together.", note: "Free · macOS · Apple silicon", download: "DuckTeams-macos-arm64.dmg" },
  { id: "duckworks", name: "DuckWorks", purpose: "Agent fleets", lead: "Coordinate your agents with Oracle and remote workspaces.", note: "Free · macOS · Apple silicon", download: "DuckWorks-macos-arm64.dmg" },
];
const compare = [
  ["Terminal, Shell, Messages, folders", true, true],
  ["Inbox, checkpoints, handoff, artifacts", true, true],
  ["Files, Git changes, PR review", true, true],
  ["Oracle", false, true],
  ["Remote workspaces", false, true],
] as const;
const pages = ["Home", "Details"];

export default function Landing() {
  const [current, setCurrent] = useState(0);

  // Keep the page navigation aligned with the visible section.
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setCurrent(Number((entry.target as HTMLElement).dataset.page));
    }, { threshold: 0.55 });
    document.querySelectorAll("[data-page]").forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  const go = (index: number) => document.querySelector(`[data-page="${index}"]`)?.scrollIntoView({ block: "start" });

  return <div className="ed-page q-page m-d">
    <a className="ed-skip" href="#main">Skip to content</a>
    <main id="main">
      <section className="md-page md-hero q-width" data-page={0} aria-label="DuckTeams">
        <header className="q-nav">
          <div className="ed-brand-group"><a href="/" className="ed-brand"><img src="/duckmark.svg" alt="" width="22" height="22"/>DuckTeams</a><a className="ed-maker" href="https://utsava.xyz">Made by Utsav</a></div>
          <nav aria-label="Site"><a href="/pricing">Pricing</a><a href="https://github.com/utsavanand/duckterm#readme">Docs</a><a href="https://github.com/utsavanand/duckterm">GitHub</a></nav>
        </header>
        <h1 className="m-motto md-motto">Your software factory, on Open Stack,<span>with autonomy on a dial.</span></h1>
        <figure className="md-frame">
          <svg className="mb-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <line x1="14" y1="11" x2="40" y2="36"/><line x1="86" y1="11" x2="62" y2="34"/><line x1="86" y1="89" x2="62" y2="66"/>
          </svg>
          <span className="md-note md-tl">DuckTeams<br/>agent teams</span>
          <span className="md-note md-br">DuckWorks<br/>agent fleets</span>
          <figcaption className="md-note md-bl">[ fig. 1 — the team ]</figcaption>
          <DuckScene/>
        </figure>
        <div className="md-editions">
          {editions.map(edition => <section key={edition.id} aria-labelledby={`d-${edition.id}`}>
            <h2 id={`d-${edition.id}`} className="md-name">{edition.name}<span className="q-label">{edition.purpose}</span></h2>
            <p className="md-lead">{edition.lead}</p>
            <div className="md-act"><a className="ed-primary" data-download={edition.download} href={`https://github.com/utsavanand/duckterm/releases/latest/download/${edition.download}`}>Download {edition.name}</a><span className="q-label">{edition.note}</span></div>
          </section>)}
        </div>
        <p className="q-label two-app-note">Two separate apps. New users can install either or both. Already use DuckTerm? Choose Update &amp; restart in your installed app to keep your sessions.</p>
      </section>

      <section className="md-page md-end q-width" data-page={pages.length - 1} aria-label="Details">
        <dl className="q-facts">
          <div><dt>Works with</dt><dd>Claude Code, Codex, Copilot, OpenCode, or any command.</dd></div>
          <div><dt>Compare</dt><dd><details><summary>DuckTeams and DuckWorks</summary>
            <table className="q-table"><thead><tr><th scope="col"><span className="ed-sr">Capability</span></th><th scope="col">DuckTeams</th><th scope="col">DuckWorks</th></tr></thead>
              <tbody>{compare.map(([name, teams, works]) => <tr key={name}><th scope="row">{name}</th><td>{teams ? "✓" : "—"}</td><td>{works ? "✓" : "—"}</td></tr>)}</tbody>
            </table></details></dd></div>
          <div><dt>Install</dt><dd>macOS 13+, Apple silicon. Open the download, then drag the app to Applications. <a href={guide}>Guide</a></dd></div>
          <div><dt>Already using DuckTerm?</dt><dd>Choose Update &amp; restart in the app. Lite and Code become DuckTeams; Full becomes DuckWorks, and your sessions stay. A fresh download starts a new, empty workspace.</dd></div>
          <div><dt>iPhone</dt><dd>Ducky shows your agents’ status. Invite-only for now.</dd></div>
          <div><dt>Updates</dt><dd><details><summary>Email me updates</summary><UpdatesSignup/></details></dd></div>
        </dl>
        <footer className="q-footer"><span>Source available · <a href="https://github.com/utsavanand/duckterm/blob/main/LICENSE">FSL-1.1-MIT</a></span><DownloadPolicyLinks/></footer>
      </section>
    </main>
    <nav className="md-pager" aria-label="Pages">{pages.map((name, index) => <button key={name} type="button" aria-label={name} aria-current={current === index ? "true" : undefined} onClick={() => go(index)}/>)}</nav>
  </div>;
}
