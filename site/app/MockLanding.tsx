"use client";

import { useCallback, useEffect, useState } from "react";
import DownloadPolicyLinks from "./DownloadPolicyLinks";
import DuckScene from "./DuckScene";
import InAction from "./InAction";
import UpdatesSignup from "./UpdatesSignup";
import "./editions.css";
import "./quiet.css";
import "./mocks.css";

export type Variant = "a" | "b" | "c" | "d";
type EditionId = "duckteams" | "duckworks";

const download = "https://github.com/utsavanand/duckterm/releases/latest/download/DuckTeams-macos-arm64.zip";
const guide = "https://github.com/utsavanand/duckterm#install";
const editions = [
  { id: "duckteams", name: "DuckTeams", purpose: "Agents and code review", lead: ["Run coding agents side by side,", "and review what they change."],
    line: "Folders, terminals, checkpoints, handoff and pull request review, with the coding agents you already use.", note: "Download, unzip, open." },
  { id: "duckworks", name: "DuckWorks", purpose: "Agent fleet", lead: ["Run and monitor agents across", "local and remote workspaces."],
    line: "Everything in DuckTeams, plus Oracle and remote workspaces.", note: "Same app. Turn it on in Settings → Get DuckWorks." },
] as const;
const compare = [
  ["Terminal, Shell, Messages, folders", true, true],
  ["Inbox, checkpoints, handoff, artifacts", true, true],
  ["Files, Git changes, PR review", true, true],
  ["Oracle", false, true],
  ["Remote workspaces", false, true],
] as const;

function Motto({ className = "" }: { className?: string }) {
  return <h1 className={`m-motto ${className}`}>Your software factory, on Open Stack,<span>with autonomy on a dial.</span></h1>;
}
function Lead({ lines }: { lines: readonly string[] }) {
  return <p className="m-lead">{lines.map(line => <span key={line}>{line}</span>)}</p>;
}
function EditionBody({ edition }: { edition: typeof editions[number] }) {
  return <>
    <Lead lines={edition.lead}/>
    <p className="m-line">{edition.line}</p>
    <a className="ed-primary" href={download}>Download for Mac</a>
    <p className="q-label m-note">{edition.note}</p>
  </>;
}
function ActionLink({ onOpen }: { onOpen: () => void }) {
  return <button type="button" className="q-link" onClick={onOpen} aria-haspopup="dialog">See it in action <span aria-hidden="true">→</span></button>;
}

function VariantA({ onOpen }: { onOpen: () => void }) {
  return <>
    <section className="ma-hero"><Motto/></section>
    <figure className="ma-frame">
      <figcaption className="ma-bar"><span className="q-label">[ fig. 1 — the team ]</span><ActionLink onOpen={onOpen}/></figcaption>
      <DuckScene/>
    </figure>
    <div className="ma-editions">
      {editions.map(edition => <section key={edition.id} aria-labelledby={`a-${edition.id}`}>
        <p className="q-label">{edition.purpose}</p>
        <h2 id={`a-${edition.id}`} className="m-name">{edition.name}</h2>
        <EditionBody edition={edition}/>
      </section>)}
    </div>
  </>;
}

function VariantB({ onOpen }: { onOpen: () => void }) {
  const [selected, setSelected] = useState<EditionId>("duckteams");
  const edition = editions.find(item => item.id === selected)!;
  const note = (id: EditionId) => ({ "aria-pressed": selected === id, onClick: () => setSelected(id) });
  return <section className="mb-hero">
    <div>
      <Motto/>
      <div className="mb-tabs" role="group" aria-label="Edition">
        {editions.map(item => <button key={item.id} type="button" {...note(item.id)}><span>{item.name}</span><span className="q-label">{item.purpose}</span></button>)}
      </div>
      <EditionBody edition={edition}/>
    </div>
    <div className="mb-art">
      <svg className="mb-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <line x1="18" y1="12" x2="40" y2="40"/><line x1="84" y1="88" x2="62" y2="62"/><line x1="86" y1="12" x2="64" y2="36"/>
      </svg>
      <button type="button" className="mb-note mb-tl" {...note("duckteams")}>DuckTeams<br/>agents and code review</button>
      <button type="button" className="mb-note mb-br" {...note("duckworks")}>DuckWorks<br/>agent fleet</button>
      <button type="button" className="mb-note mb-tr" onClick={onOpen} aria-haspopup="dialog">See it in action →</button>
      <DuckScene/>
    </div>
  </section>;
}

function VariantC({ onOpen }: { onOpen: () => void }) {
  return <>
    <section className="mc-hero"><Motto/><ActionLink onOpen={onOpen}/></section>
    <div className="mc-cards">
      {editions.map((edition, index) => <section key={edition.id} className="mc-card" aria-labelledby={`c-${edition.id}`}>
        <div className="mc-art">
          {index === 0 ? <DuckScene/> :
            <div className="ed-duck-stage ed-duck-stopmotion mc-still" role="img" aria-label="Three ducks at a laptop; one raises a wing."><div className="ed-duck-sprite" style={{ animation: "none", backgroundPosition: "100% 100%" }}/></div>}
        </div>
        <h2 id={`c-${edition.id}`} className="m-name mc-name">{edition.name}</h2>
        <p className="q-label mc-purpose">{edition.purpose}</p>
        <EditionBody edition={edition}/>
      </section>)}
    </div>
  </>;
}

export function MockBar({ variant }: { variant: Variant }) {
  return <nav className="m-mockbar" aria-label="Mock options">Mock {(["a", "b", "c", "d"] as const).map(v => <a key={v} href={`/mock/${v}`} aria-current={v === variant ? "page" : undefined}>{v.toUpperCase()}</a>)}</nav>;
}

export default function MockLanding({ variant }: { variant: Variant }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const openPanel = () => setOpen(true);
  // duckterm.dev/#action opens the panel, so the walkthrough can be linked to.
  useEffect(() => { if (window.location.hash === "#action") setOpen(true); }, []);
  const Body = { a: VariantA, b: VariantB, c: VariantC, d: VariantA }[variant];

  return <div className={`ed-page q-page m-${variant}`}>
    <a className="ed-skip" href="#main">Skip to content</a>
    <header className="q-width q-nav">
      <div className="ed-brand-group"><a href="/" className="ed-brand"><img src="/duckmark.svg" alt="" width="22" height="22"/>DuckTeams</a><a className="ed-maker" href="https://utsava.xyz">Made by Utsav</a></div>
      <nav aria-label="Site"><a href="https://github.com/utsavanand/duckterm#readme">Docs</a><a href="https://github.com/utsavanand/duckterm">GitHub</a></nav>
    </header>
    <main id="main" className="q-width">
      <Body onOpen={openPanel}/>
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
    </main>
    <footer className="q-width q-footer"><span>Source available · <a href="https://github.com/utsavanand/duckterm/blob/main/LICENSE">FSL-1.1-MIT</a></span><DownloadPolicyLinks/></footer>
    <InAction open={open} onClose={close}/>
    <MockBar variant={variant}/>
  </div>;
}
