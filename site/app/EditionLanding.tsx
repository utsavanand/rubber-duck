"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import DemoPlayback from "./DemoPlayback";
import DuckScene from "./DuckScene";
import DownloadPolicyLinks from "./DownloadPolicyLinks";
import UpdatesSignup from "./UpdatesSignup";
import "./editions.css";

type EditionId = "duckteams" | "duckworks";
type Edition = { id: EditionId; name: string; purpose: string; lead: string; description: string };
const editions: Edition[] = [
  { id: "duckteams", name: "DuckTeams", purpose: "Agents and code review", lead: "Run coding agents side by side, and review what they change.", description: "Organize sessions in folders and workstreams. Use terminal layouts, Shell, Messages, session status and supported forks with your installed coding agents. Read files and Git changes, keep checkpoints, hand work off, and review pull requests." },
  { id: "duckworks", name: "DuckWorks", purpose: "Agent fleet", lead: "Run and monitor agents across local and remote workspaces.", description: "Everything in DuckTeams, plus Oracle and remote workspace management. It is the same app: turn DuckWorks on in Settings. Autopilot, flows with approval steps and your own model key are being switched on in stages." },
];
const duckworksScope = [["Oracle", "Included"], ["Remote workspaces", "Included"], ["Autopilot", "Coming"], ["Teams and flows with approval steps", "Coming"], ["Your own model key and cloud", "Coming"]];
const rows = [
  { name: "Inbox, checkpoints, handoff & Artifacts", cells: ["yes", "yes"] },
  { name: "Files & Git changes", cells: ["yes", "yes"] },
  { name: "Folder chats & connectors", cells: ["yes", "yes"] },
  { name: "PR review platform", cells: ["yes", "yes"] },
  { name: "Oracle", cells: ["no", "yes"] },
  { name: "Remote workspaces", cells: ["no", "yes"] },
  { name: "Autopilot, teams & flows", cells: ["no", "Coming"] },
  { name: "Your own model key & cloud", cells: ["no", "Coming"] },
];
// Links shared under the earlier edition names still open the edition that now holds those features.
const formerEditions: Record<string, EditionId> = { lite: "duckteams", code: "duckteams", duckterm: "duckteams", full: "duckworks" };

// One app for both editions. The release that renames the app publishes this alias; the page ships after it.
const download = "https://github.com/utsavanand/duckterm/releases/latest/download/DuckTeams-macos-arm64.zip";
const installationGuide = "https://github.com/utsavanand/duckterm#install";

function Mark({ value }: { value: string }) {
  if (value === "yes") return <span className="ed-check"><span aria-hidden="true">✓</span><span className="ed-sr">Included</span></span>;
  if (value === "no") return <span className="ed-no"><span aria-hidden="true">—</span><span className="ed-sr">Not included</span></span>;
  return <span className="ed-cell-text">{value}</span>;
}

export default function EditionLanding() {
  const [selected, setSelected] = useState<EditionId>("duckteams");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    const read = () => { const hash = window.location.hash.slice(1); const id = formerEditions[hash] ?? hash; if (editions.some(item => item.id === id)) setSelected(id as EditionId); };
    read(); window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const choose = (id: EditionId) => { setSelected(id); history.replaceState(null, "", `#${id}`); };
  const keydown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % editions.length;
    else if (event.key === "ArrowLeft") next = (index + editions.length - 1) % editions.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = editions.length - 1;
    else return;
    event.preventDefault(); choose(editions[next].id); tabs.current[next]?.focus();
  };
  return <div className="ed-page">
    <a className="ed-skip" href="#edition-content">Skip to edition details</a>
    <header className="ed-nav ed-width">
      <div className="ed-brand-group"><a href="#duckteams" className="ed-brand" aria-label="DuckTeams home" onClick={event => { event.preventDefault(); choose("duckteams"); window.scrollTo({top:0}); }}><img src="/duckmark.svg" alt="" width="25" height="25"/>DuckTeams</a><a className="ed-maker" href="https://utsava.xyz">Made by Utsav</a></div>
      <div className="ed-nav-links"><a href="#compare">Compare</a><a href="#ducky">Ducky<span className="ed-nav-detail"> for iPhone</span></a><a href="https://github.com/utsavanand/duckterm#readme">Docs</a><a href="https://github.com/utsavanand/duckterm">GitHub</a></div>
    </header>
    <main>
      <section className="ed-width ed-top" aria-label="DuckTeams editions">
        <p className="ed-motto">Your software factory, on Open Stack, <span>with autonomy on a dial.</span></p>
        <div className="ed-edition-heading">Desktop editions</div>
        <div className="ed-selector" role="tablist" aria-label="Choose a desktop edition">
          {editions.map((item, index) => <button key={item.id} ref={el => { tabs.current[index] = el; }} type="button" id={`tab-${item.id}`} role="tab" aria-selected={selected === item.id} aria-controls={`panel-${item.id}`} tabIndex={selected === item.id ? 0 : -1} onClick={() => choose(item.id)} onKeyDown={event => keydown(event, index)}><span className="ed-tab-name">{item.name}</span><span className="ed-tab-purpose">{item.purpose}</span></button>)}
        </div>
        <div id="edition-content" tabIndex={-1}>
          {editions.map(item => <div key={item.id} id={`panel-${item.id}`} role="tabpanel" aria-labelledby={`tab-${item.id}`} hidden={selected !== item.id} className="ed-edition-panel">
            <div className="ed-intro">
              <p className="ed-kicker">Desktop <span>/</span> {item.purpose}</p>
              <h1>{item.name}</h1>
              <p className="ed-lead">{item.lead}</p>
              <p className="ed-description">{item.description}</p>
              <div className="ed-action-area">
                <a className="ed-primary" href={download} aria-describedby={`${item.id}-download-note`}>Download for Mac</a>
                <p id={`${item.id}-download-note`} className="ed-availability">macOS 13+ · Apple silicon<br/>{item.id === "duckteams" ? <>Download, unzip, open. <a href="#install">Installation steps</a></> : <>DuckWorks is part of DuckTeams. After installing, open Settings and choose <strong>Get DuckWorks</strong>.</>}</p>
              </div>
              <p className="ed-ai-note">By default, AI analysis uses your installed coding harness, such as Claude Code or Codex, and its existing login. Responses may take a little longer.</p>
              {item.id === "duckworks" && <ul className="ed-scope">{duckworksScope.map(([name, state]) => <li key={name}><span>{name}</span><span data-state={state}>{state}</span></li>)}</ul>}
            </div>
            <DuckScene/>
          </div>)}
        </div>
      </section>
      <section className="ed-width ed-demo-section" id="demo" aria-labelledby="demo-title">
        <div className="ed-section-head"><h2 id="demo-title">The app in use.</h2><p>A recorded workflow in the current desktop app.</p></div>
        <div id="animated-demo" className="ed-demo">
          <video id="demo-video" muted loop playsInline preload="metadata" poster="/duckterm-dashboard-poster.jpg" aria-label="DuckTeams dashboard recording with fictional demo sessions"><source src="/duckterm-dashboard.mp4" type="video/mp4"/>Your browser does not support this recording.</video>
          <div className="ed-video-progress" aria-hidden="true"><div id="video-progress"/></div>
          <div className="ed-video-controls"><span id="demo-step">Sessions grouped in folders</span><button id="demo-pause" type="button">Play</button><button id="demo-replay" type="button">Replay</button><button id="demo-expand" type="button">Full screen</button></div>
        </div>
        <p className="ed-demo-caption">Real app recording. Fictional projects and messages. Available tools vary by edition.</p>
      </section>
      <section className="ed-width ed-comparison" id="compare" aria-labelledby="compare-title">
        <div className="ed-section-head"><h2 id="compare-title">Compare desktop editions</h2></div>
        <div className="ed-foundation"><p>In both editions</p><div><span>Terminal, Shell &amp; Messages</span><span>Folders &amp; workstreams</span><span>Installed harnesses &amp; custom commands</span><span>Supported session forks / Status</span></div></div>
        <div className="ed-table-wrap">
          <table className="ed-table"><caption className="ed-sr">Features in DuckTeams and DuckWorks. A checkmark means included; a dash means not included.</caption>
            <colgroup><col className="ed-feature-col"/>{editions.map(item => <col key={item.id} className={selected === item.id ? "ed-col-selected" : ""}/>)}</colgroup>
            <thead><tr><th scope="col">Capabilities</th>{editions.map(item => <th scope="col" key={item.id} data-selected={selected === item.id}><button type="button" onClick={() => { choose(item.id); const content = document.getElementById("edition-content"); content?.focus({preventScroll:true}); content?.scrollIntoView({block:"start"}); }}>{item.name}<span className="ed-sr"> edition details</span></button></th>)}</tr></thead>
            <tbody>{rows.map(row => <tr key={row.name}><th scope="row">{row.name}</th>{row.cells.map((value,index) => <td key={index}><Mark value={value}/></td>)}</tr>)}</tbody>
          </table>
        </div>
        <div className="ed-compare-notes"><p>DuckWorks is turned on in Settings, in the same app. “Coming” means built and not yet switched on in public downloads.</p></div>
      </section>
      <section className="ed-width ed-companion" id="ducky" aria-labelledby="ducky-title">
        <div className="ed-companion-identity">
          <svg className="ed-phone" width="56" height="82" viewBox="0 0 56 82" fill="none" aria-hidden="true"><rect x="7" y="3" width="42" height="76" rx="9" stroke="currentColor" strokeWidth="2"/><path d="M23 10h10M22 72h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="m20 40 6 6 11-13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          <div><p className="ed-kicker">iPhone companion</p><h2 id="ducky-title">Ducky</h2><p className="ed-availability">Invite-only · not yet available</p></div>
        </div>
        <div className="ed-companion-copy"><p>Check your agents from your iPhone.</p><p>Browse folders and check observed agent status while the app is open.</p><p className="ed-companion-note">Read-only, with foreground refresh and stale or offline status identified. No background push notifications, replies, or terminal control. Works with both editions.</p></div>
      </section>
      <section className="ed-width ed-tools" aria-label="Supported coding tools"><p>BRING YOUR TOOLS</p><div><span>Claude Code</span><span>Codex</span><span>Copilot</span><span>OpenCode</span><span>Custom commands</span></div></section>
      <section className="ed-width ed-release ed-install" id="install" aria-labelledby="release-title">
        <div className="ed-section-head"><h2 id="release-title">Install DuckTeams</h2><a href={installationGuide} className="ed-text-link">Full installation guide</a></div>
        <p>For Apple Silicon Macs running macOS 13+. Everything needed to run DuckTeams is included. Install and sign in to the coding agents you want to use separately.</p>
        <ol className="ed-install-steps">
          <li><h3>Download</h3><p><a href={download}>Get DuckTeams for Mac</a>. Signed and notarized for macOS.</p></li>
          <li><h3>Add to Applications</h3><p>Unzip the download and move <strong>DuckTeams.app</strong> to your Applications folder.</p></li>
          <li><h3>Open and start a session</h3><p>Open DuckTeams, choose <strong>New → New session</strong>, and select an installed coding agent and your project.</p><p>Git is needed for Git workstreams.</p></li>
          <li><h3>Turn on DuckWorks, if you want it</h3><p>Open Settings and choose <strong>Get DuckWorks</strong>. Your sessions stay as they are.</p></li>
        </ol>
      </section>
      <section className="ed-width ed-release ed-install" id="updates" aria-labelledby="updates-title">
        <div className="ed-section-head"><h2 id="updates-title">Get update emails</h2></div>
        <p>Optional. Downloading and using DuckTeams never needs an email address.</p>
        <UpdatesSignup/>
      </section>
    </main>
    <footer className="ed-width ed-footer"><a href="#duckteams" className="ed-brand" onClick={event => { event.preventDefault(); choose("duckteams"); window.scrollTo({top:0}); }}><img src="/duckmark.svg" alt="" width="22" height="22"/>DuckTeams</a><p className="policy-footer-copy">Source available · <a href="https://github.com/utsavanand/duckterm/blob/main/LICENSE">FSL-1.1-MIT</a><br/>Becomes MIT after two years.<DownloadPolicyLinks/></p></footer>
    <DemoPlayback/>
  </div>;
}
