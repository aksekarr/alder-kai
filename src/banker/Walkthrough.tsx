import { useEffect, useRef, useState } from "react";
import { save, stored } from "../storage";
import { seed } from "./case";
import { cues, replayKey, type Cue } from "./guide";

export function GuideStart() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (
      new URLSearchParams(location.search).has("intro") ||
      !stored("tour.seen", false)
    )
      dialog.current?.showModal();
  }, []);
  function start() {
    if (!save(replayKey, seed)) return setFailed(true);
    save("tour.seen", true);
    location.href = "?banker&guide";
  }
  return (
    <>
      <button
        className="tour-start"
        onClick={() => dialog.current?.showModal()}
      >
        Start guided demo
      </button>
      <dialog
        className="tour-intro"
        ref={dialog}
        aria-labelledby="intro-title"
        onClose={() => save("tour.seen", true)}
      >
        <small>Eleanor’s desk · Guided demo · 2 min</small>
        <h2 id="intro-title">One request, both sides</h2>
        <p>
          Alexander needs £350,000 for a property purchase. Join Eleanor as she
          checks the timing, then switch to Alexander’s phone to review the
          offer.
        </p>
        <button className="new" onClick={start}>
          Follow a client request <span aria-hidden="true">→</span>
        </button>
        <button onClick={() => dialog.current?.close()}>
          Explore independently
        </button>
        {failed && (
          <p role="alert">
            The walkthrough needs browser storage to share the enquiry between
            views.
          </p>
        )}
      </dialog>
    </>
  );
}

export function Guide({
  cue,
  phone = false,
  paused,
  resume,
  recovery,
}: {
  cue: Cue;
  phone?: boolean;
  paused: boolean;
  resume?: () => void;
  recovery?: string;
}) {
  const bar = useRef<HTMLDivElement>(null);
  const [step, instruction] = cues[cue];
  const targetCue =
    cue === "returnedDate" ? "return" : cue === "reviewedDate" ? "refer" : cue;
  useEffect(() => {
    if (resume || recovery) return;
    const root = bar.current!.getRootNode() as Document | ShadowRoot;
    const target = root.querySelector<HTMLElement>(
      '[data-cue="' + targetCue + '"]',
    );
    if (!target) return;
    target.classList.add("tour-target");
    if (!paused) target.classList.add("tour-pulse");
    const frame = requestAnimationFrame(() => {
      if (cue === "terms" || cue === "done") return;
      const context = root.querySelector<HTMLElement>(
        '[data-guide-context="' + targetCue + '"]',
      );
      const anchor = context || target;
      const rect = anchor.getBoundingClientRect();
      const barHeight =
        getComputedStyle(bar.current!).position === "sticky"
          ? bar.current!.offsetHeight
          : 0;
      if (context)
        anchor.style.scrollMarginTop = (phone ? 0 : barHeight) + 18 + "px";
      if (
        context ||
        rect.top < barHeight + 12 ||
        rect.bottom > innerHeight - 24
      )
        anchor.scrollIntoView({
          block: context ? "start" : "center",
          behavior: paused ? "instant" : "smooth",
        });
    });
    return () => {
      cancelAnimationFrame(frame);
      target.classList.remove("tour-target", "tour-pulse");
    };
  }, [cue, targetCue, phone, paused, !!resume, recovery]);
  return (
    <div ref={bar} className={"tour " + (phone ? "tour-phone" : "tour-desk")}>
      <div aria-live="polite">
        <small>
          {phone ? "Alexander" : "Eleanor"} ·{" "}
          {cue === "done" ? "Complete" : "Step " + step + " of 7"}
        </small>
        <div className="tour-track" aria-hidden="true">
          <i style={{ width: (step / 7) * 100 + "%" }} />
        </div>
      </div>
      <div className="tour-copy" role="status">
        {recovery ||
          (resume
            ? "Return to the guided request when you’re ready."
            : instruction)}
      </div>
      {resume && <button onClick={resume}>Resume demo</button>}
      {!resume && !recovery && targetCue === "return" && (
        <a data-cue="return" href="?banker&guide">
          Return to Eleanor →
        </a>
      )}
      <a
        className="tour-exit"
        href={
          cue === "done" && !recovery
            ? "?recap"
            : phone
              ? "?client#/home"
              : "?banker"
        }
      >
        {cue === "done" && !recovery ? "Finish demo →" : "Exit guide"}
      </a>
    </div>
  );
}
