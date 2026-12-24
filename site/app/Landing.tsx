"use client";

import { useState } from "react";
import DownloadPolicyLinks from "./DownloadPolicyLinks";
import DuckScene from "./DuckScene";
import ChromeField from "./ChromeField";
import UpdatesSignup from "./UpdatesSignup";
import "./editions.css";
import "./quiet.css";
import "./landing.css";

const editions = [
  { id: "duckteams", name: "DuckTeams", lead: "Run a team of coding agents that work together.", download: "DuckTeams-macos-arm64.dmg" },
  { id: "duckworks", name: "DuckWorks", lead: "Coordinate your agents with Oracle and remote workspaces.", download: "DuckWorks-macos-arm64.dmg" },
];

export default function Landing() {
  const [playing, setPlaying] = useState(false);

  return <div className="ed-page q-page m-d">
    <a className="ed-skip" href="#main">Skip to content</a>
    <ChromeField className="md-field" playing={playing} speed={0.06} bands={40}/>
    <main id="main">
      <section className="md-page md-hero q-width" aria-label="DuckTeams">
        <header className="q-nav">
          <div className="ed-brand-group"><a href="/" className="ed-brand"><img src="/duckmark.svg" alt="" width="22" height="22"/>DuckTeams</a><a className="ed-maker" href="https://utsava.xyz">Made by Utsav</a></div>
          <nav aria-label="Site"><a href="/pricing">Pricing</a><a href="https://github.com/utsavanand/duckterm#readme">Docs</a><a href="https://github.com/utsavanand/duckterm">GitHub</a></nav>
        </header>
        <h1 className="m-motto md-motto">Your software factory, on Open Stack,<span>with autonomy on a dial.</span></h1>
        <figure className="md-frame">
          <ChromeField className="md-metal" playing={playing} speed={0.12} bands={28}/>
          <div className="md-veil" aria-hidden="true"/>
          <div className="md-dots" aria-hidden="true"/>
          <span className="md-note md-tl">DuckTeams<br/>agent teams</span>
          <span className="md-note md-br">DuckWorks<br/>agent fleets</span>
          <figcaption className="md-note md-bl">[ fig. 1 — the team ]</figcaption>
          <DuckScene onPlayingChange={setPlaying}/>
        </figure>
        <div className="md-editions">
          {editions.map(edition => <section key={edition.id} aria-label={edition.name}>
            <a className="ed-primary" data-download={edition.download} href={`https://github.com/utsavanand/duckterm/releases/latest/download/${edition.download}`}>Download {edition.name}</a>
            <p className="md-lead">{edition.lead}</p>
          </section>)}
        </div>
        <p className="two-app-note">Already using DuckTerm? Choose Update &amp; restart in the app. Lite and Code become DuckTeams; Full becomes DuckWorks, and your sessions stay. A fresh download starts a new, empty workspace.</p>
        <details className="md-updates">
          <summary>Email me updates</summary>
          <UpdatesSignup/>
        </details>
        <footer className="q-footer"><span>macOS 13+, Apple silicon · Source available · <a href="https://github.com/utsavanand/duckterm/blob/main/LICENSE">FSL-1.1-MIT</a></span><DownloadPolicyLinks/></footer>
      </section>
    </main>
  </div>;
}
