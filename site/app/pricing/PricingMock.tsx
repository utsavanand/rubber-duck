"use client";

import { useState } from "react";
import DownloadPolicyLinks from "../DownloadPolicyLinks";
import "../editions.css";
import "../quiet.css";
import "../mocks.css";
import "./pricing.css";

type EditionId = "duckteams" | "duckworks";
const download = "https://github.com/utsavanand/duckterm/releases/latest/download/DuckTeams-macos-arm64.zip";
// Proposed for the owner's decision; the paid plan has no name yet and no price is committed.
const editions: Record<EditionId, { name: string; purpose: string; free: string[]; paid: string[]; price: { month: string; week: string } }> = {
  duckteams: {
    name: "DuckTeams", purpose: "Agent teams",
    free: ["A team of coding agents on your Mac", "Agents ask each other through inboxes", "Fork an agent, merge it back", "Checkpoints, handoff and PR review", "Your own Claude Code or Codex login"],
    paid: ["Everything in Free", "Agents on cloud machines, 30 hours a month", "Agents keep running when your Mac is closed", "Ducky on iPhone away from home, with notifications"],
    price: { month: "$10", week: "$3" },
  },
  duckworks: {
    name: "DuckWorks", purpose: "Automations",
    free: ["Everything in DuckTeams Free", "Oracle watches your agents", "Remote workspaces on machines you own", "Autopilot while your Mac is on"],
    paid: ["Everything in DuckWorks Free and DuckTeams Paid", "Cloud machines, 60 hours a month", "Autopilots that run around the clock", "Triggers: GitHub issues, Slack, schedules, webhooks"],
    price: { month: "$20", week: "$6" },
  },
};

export default function PricingMock() {
  const [edition, setEdition] = useState<EditionId>("duckteams");
  const [period, setPeriod] = useState<"month" | "week">("month");
  const item = editions[edition];
  return <div className="ed-page q-page m-p">
    <header className="q-width q-nav">
      <div className="ed-brand-group"><a href="/" className="ed-brand"><img src="/duckmark.svg" alt="" width="22" height="22"/>DuckTeams</a><a className="ed-maker" href="https://utsava.xyz">Made by Utsav</a></div>
      <nav aria-label="Site"><a href="/pricing" aria-current="page">Pricing</a><a href="https://github.com/utsavanand/duckterm#readme">Docs</a><a href="https://github.com/utsavanand/duckterm">GitHub</a></nav>
    </header>
    <main className="q-width mp-main">
      <h1 className="m-motto mp-title">Free on your Mac.<span>Paid when your agents run in the cloud.</span></h1>
      <div className="mp-controls">
        <div className="mp-tabs" role="tablist" aria-label="Edition">
          {(Object.keys(editions) as EditionId[]).map(id => <button key={id} type="button" role="tab" aria-selected={edition === id} onClick={() => setEdition(id)}>{editions[id].name}<span className="q-label">{editions[id].purpose}</span></button>)}
        </div>
        <div className="mp-period" role="group" aria-label="Billing period">
          {(["month", "week"] as const).map(value => <button key={value} type="button" aria-pressed={period === value} onClick={() => setPeriod(value)}>{value === "month" ? "Monthly" : "Weekly"}</button>)}
        </div>
      </div>
      <div className="mp-plans" role="tabpanel" aria-label={item.name}>
        <section aria-labelledby="plan-free">
          <h2 id="plan-free" className="mp-name">{item.name} Free</h2>
          <p className="mp-price">$0</p>
          <ul>{item.free.map(line => <li key={line}>{line}</li>)}</ul>
          <a className="ed-primary mp-cta" href={download}>Download for Mac</a>
        </section>
        <section aria-labelledby="plan-paid">
          <h2 id="plan-paid" className="mp-name">{item.name} Paid</h2>
          <p className="mp-price">{item.price[period]}<span>{period === "month" ? "per month" : "per week"}</span></p>
          <ul>{item.paid.map(line => <li key={line}>{line}</li>)}</ul>
          <div className="mp-cta-row"><a className="ed-primary mp-cta" href={download}>Download for Mac</a><span className="q-label">Then subscribe in Settings</span></div>
        </section>
      </div>
      <p className="q-label mp-mock">Mock · prices, hours and the free/paid split are proposals for the owner to decide; the paid plan has no name yet</p>
    </main>
    <footer className="q-width q-footer"><span>Source available · <a href="https://github.com/utsavanand/duckterm/blob/main/LICENSE">FSL-1.1-MIT</a></span><DownloadPolicyLinks/></footer>
  </div>;
}
