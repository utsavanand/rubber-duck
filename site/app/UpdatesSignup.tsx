"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

export default function UpdatesSignup() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const inFlight = useRef<AbortController | null>(null);
  useEffect(() => () => inFlight.current?.abort(), []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const controller = new AbortController();
    inFlight.current = controller;
    setState("saving"); setMessage("");
    const timeout = setTimeout(() => controller.abort(), 35000);
    try {
      const response = await fetch("/api/updates-subscription", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), subscribe: true, request_id: crypto.randomUUID() }), signal: controller.signal, cache: "no-store" });
      if (response.ok) { setState("done"); setMessage("Thanks. We’ll email you when there is an update."); }
      else if (response.status === 400) { setState("error"); setMessage("Enter a valid email address."); }
      else { setState("error"); setMessage("We couldn’t save that right now. Try again later."); }
    } catch { setState("error"); setMessage("We couldn’t save that right now. Try again later."); }
    finally { clearTimeout(timeout); inFlight.current = null; }
  }

  return <form className="ed-updates-form" onSubmit={submit} aria-busy={state === "saving"}>
    {state !== "done" && <>
      <label htmlFor="updates-email">Email address</label>
      <div className="ed-updates-fields">
        <input id="updates-email" type="email" name="email" autoComplete="email" placeholder="you@company.com" value={email}
          onChange={event => { setEmail(event.target.value); setState("idle"); setMessage(""); }}
          readOnly={state === "saving"} required maxLength={254} aria-invalid={state === "error" || undefined} aria-describedby="updates-email-note updates-email-status"/>
        <button className="ed-primary" type="submit" disabled={state === "saving"}>{state === "saving" ? "Saving…" : "Email me updates"}</button>
      </div>
    </>}
    <p id="updates-email-status" className="ed-updates-status" role={state === "error" ? "alert" : "status"}>{message}</p>
    <p id="updates-email-note" className="ed-availability">Optional. Downloads do not require an email address. Used only for product update emails. Unsubscribe at any time. <a href="/download-privacy">Privacy</a></p>
  </form>;
}
