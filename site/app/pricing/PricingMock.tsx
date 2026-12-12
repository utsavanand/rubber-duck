"use client";

import { useState } from "react";
import DownloadPolicyLinks from "../DownloadPolicyLinks";
import "../editions.css";
import "../quiet.css";
import "../mocks.css";
import "./pricing.css";

const download = "https://github.com/utsavanand/duckterm/releases/latest/download/DuckTeams-macos-arm64.zip";
// Proposed for the owner's decision; nothing here is a committed price.
const price = { month: { amount: "$20", per: "per month" }, week: { amount: "$6", per: "per week" } };
const free = [
  "DuckTeams and DuckWorks, the whole app",
  "Unlimited agents on your Mac",
  "Inbox, fork and merge, checkpoints, PR review",
  "Remote workspaces on machines you own",
  "Autopilot while your Mac is on",
  "Uses your own Claude Code or Codex login",
];
const paid = [
  "Everything in Free",
  "Cloud machines for your agents, 60 hours a month included",
  "Agents keep running when your Mac is closed",
  "Autopilots that run around the clock",
  "Triggers: GitHub issues and labels, Slack, schedules, webhooks",
  "Ducky on iPhone away from home, with notifications",
];

export default function PricingMock() {
  const [period, setPeriod] = useState<"month" | "week">("month");
  return <div className="ed-page q-page m-p">
    <header className="q-width q-nav">
      <div className="ed-brand-group"><a href="/" className="ed-brand"><img src="/duckmark.svg" alt="" width="22" height="22"/>DuckTeams</a><a className="ed-maker" href="https://utsava.xyz">Made by Utsav</a></div>
      <nav aria-label="Site"><a href="/pricing" aria-current="page">Pricing</a><a href="https://github.com/utsavanand/duckterm#readme">Docs</a><a href="https://github.com/utsavanand/duckterm">GitHub</a></nav>
    </header>
    <main className="q-width mp-main">
      <h1 className="m-motto mp-title">Free on your Mac.<span>Pay when agents run in the cloud.</span></h1>
      <div className="mp-period" role="group" aria-label="Billing period">
        {(["month", "week"] as const).map(value => <button key={value} type="button" aria-pressed={period === value} onClick={() => setPeriod(value)}>{value === "month" ? "Monthly" : "Weekly"}</button>)}
      </div>
      <div className="mp-plans">
        <section aria-labelledby="plan-free">
          <p className="q-label">DuckTeams · DuckWorks</p>
          <h2 id="plan-free" className="mp-name">Free</h2>
          <p className="mp-price">$0</p>
          <ul>{free.map(item => <li key={item}>{item}</li>)}</ul>
          <a className="ed-primary mp-cta" href={download}>Download for Mac</a>
        </section>
        <section aria-labelledby="plan-paid">
          <p className="q-label">Cloud</p>
          <h2 id="plan-paid" className="mp-name">Red Duck</h2>
          <p className="mp-price">{price[period].amount}<span>{price[period].per}</span></p>
          <ul>{paid.map(item => <li key={item}>{item}</li>)}</ul>
          <button type="button" className="ed-primary mp-cta" disabled>Subscribe · coming soon</button>
        </section>
      </div>
      <p className="q-label mp-mock">Mock · plan name, prices, included hours and the list are proposals for the owner to decide</p>
    </main>
    <footer className="q-width q-footer"><span>Source available · <a href="https://github.com/utsavanand/duckterm/blob/main/LICENSE">FSL-1.1-MIT</a></span><DownloadPolicyLinks/></footer>
  </div>;
}
