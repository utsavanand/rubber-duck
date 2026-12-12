"use client";

import { useEffect, useRef, useState } from "react";

// Each chapter is one thing a person does, in the order they would do it.
// The clips are stand-ins cut from the existing recording until each is recorded.
const chapters = [
  { title: "Start an agent", line: "Pick a project and a coding agent. It gets its own terminal.", at: 2 },
  { title: "Agents ask each other", line: "One agent sends a question to another’s inbox and carries on when the answer lands.", at: 12 },
  { title: "Fork, then merge back", line: "Split an agent to try something. Merge what it learned into the original.", at: 22 },
  { title: "Review the change", line: "Read the diff and the pull request beside the agent that wrote it.", at: 32 },
];

export default function InAction({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [current, setCurrent] = useState(0);
  const panel = useRef<HTMLElement>(null);
  const clips = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    if (!open) return;
    const from = document.activeElement as HTMLElement | null;
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    document.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = ""; from?.focus(); };
  }, [open, onClose]);

  // Only the chapter in view plays, so four videos never decode at once.
  useEffect(() => {
    if (!open) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setCurrent(Number((entry.target as HTMLElement).dataset.index));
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

  return <>
    <div className="q-scrim" data-open={open} onClick={onClose} aria-hidden="true"/>
    <aside ref={panel} className="q-panel" data-open={open} role="dialog" aria-modal="true" aria-label="DuckTeams in action" tabIndex={-1} inert={!open}>
      <header className="q-panel-head">
        <span className="q-label">In action</span>
        <ol>{chapters.map((chapter, index) => <li key={chapter.title}><button type="button" aria-current={current === index ? "step" : undefined} onClick={() => go(index)}>{chapter.title}</button></li>)}</ol>
        <button type="button" className="q-close" onClick={onClose}>Close</button>
      </header>
      {chapters.map((chapter, index) => <section key={chapter.title} className="q-chapter" data-index={index}>
        <p className="q-label">{String(index + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}</p>
        <h2>{chapter.title}</h2>
        <p className="q-line">{chapter.line}</p>
        <video ref={node => { clips.current[index] = node; }} muted loop playsInline preload="none" poster="/duckterm-dashboard-poster.jpg" src={`/duckterm-dashboard.mp4#t=${chapter.at}`} aria-label={`${chapter.title}: recording of the desktop app`}/>
        <p className="q-label q-standin">Stand-in recording. Each chapter gets its own clip.</p>
      </section>)}
    </aside>
  </>;
}
