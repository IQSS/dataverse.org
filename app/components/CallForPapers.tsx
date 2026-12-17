"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CFP_CALL, CFP_DEADLINE, CFP_FORM } from "../call-for-papers";

// Builds after the deadline leave this out (see layout.tsx); the check below also hides it on
// pages built earlier or left open, so it disappears on its own at 11:59 PM PST, December 23.
const DISMISSED = "dcm2027-cfp-dismissed";

// Whole days from today to December 23, counted on the Pacific calendar.
function closesLabel() {
  if (Date.now() >= CFP_DEADLINE || localStorage.getItem(DISMISSED)) return "";
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
  const days = Math.round((Date.parse("2026-12-23") - Date.parse(today)) / 86_400_000);
  return days <= 0 ? "Closes today" : days === 1 ? "Closes tomorrow" : `Closes in ${days} days`;
}
const noSubscription = () => () => {};

export default function CallForPapers() {
  // Empty on the server, so the card is built hidden and the browser decides whether to show it.
  const label = useSyncExternalStore(noSubscription, closesLabel, () => "");
  const [closed, setClosed] = useState(false);
  const card = useRef<HTMLElement>(null);
  const open = label !== "" && !closed;

  const close = () => {
    localStorage.setItem(DISMISSED, "1");
    setClosed(true);
  };

  useEffect(() => {
    if (!open) return;
    // Sit just below the header, whose height changes with the screen width.
    const place = () => { card.current!.style.top = `${document.querySelector("header")!.getBoundingClientRect().bottom + window.scrollY + 16}px`; };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
    place();
    window.addEventListener("resize", place);
    document.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("resize", place); document.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <aside ref={card} className="cfp-popup" aria-labelledby="cfp-title" hidden={!open}>
      <div className="cfp-date" aria-hidden="true"><span>Dec</span><b>23</b></div>
      <div className="cfp-body">
        <p className="cfp-kicker">Dataverse Community Meeting 2027</p>
        <p className="cfp-title" id="cfp-title">Call for papers closes December 23</p>
        <p className="cfp-meta">KU Leuven, Belgium · May 25–28, 2027{label && <> · <strong>{label}</strong></>}</p>
        <div className="cfp-actions">
          <a className="cfp-submit" href={CFP_FORM}>Submit a proposal</a>
          <a className="cfp-read" href={CFP_CALL}>Read the call <span aria-hidden="true">↗</span></a>
        </div>
      </div>
      <button type="button" className="cfp-close" aria-label="Close the call for papers announcement" onClick={close}>
        <svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m3.5 3.5 9 9m0-9-9 9" /></svg>
      </button>
    </aside>
  );
}
