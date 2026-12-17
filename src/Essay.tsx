import { useState, useRef, useEffect } from "react";
import copy from "./read-me.txt?raw";

const paragraphs = copy.trim().split(/\n\s*\n/);
const words = paragraphs.map((p) => p.split(/\s+/));
const total = words.reduce((n, p) => n + p.length, 0);
function text(count: number) {
  let remaining = count;
  return words.map((line, i) => {
    if (remaining <= 0) return null;
    const Tag = i === 0 ? "h2" : "p";
    const visible = line.slice(0, remaining).join(" ");
    remaining -= line.length;
    return <Tag key={i}>{visible}</Tag>;
  });
}
export function FullEssay() {
  return <>{text(total)}</>;
}
export function Essay({ still }: { still: boolean }) {
  const [count, reveal] = useState(still ? total : 3);
  const region = useRef<HTMLDivElement>(null);
  const done = count >= total || still;
  useEffect(() => {
    if (still) {
      reveal(total);
      return;
    }
    if (done) return;
    const start = performance.now();
    const wordsPerSecond = 115;
    let frame: number;
    const tick = (now: number) => {
      const elapsed = Math.max(0, now - start) / 1000;
      const next = Math.min(total, 3 + Math.floor(elapsed * wordsPerSecond));
      reveal(next);
      if (next < total) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [done, still]);
  return (
    <>
      {!done && (
        <button
          className="essay-skip"
          onClick={() => {
            region.current?.focus({ preventScroll: true });
            reveal(total);
          }}
        >
          Show all
        </button>
      )}
      <div
        className="notes-text"
        tabIndex={0}
        role="region"
        aria-label="About Alder Kai"
        ref={region}
      >
        <div className="essay-accessible">{text(total)}</div>
        <div aria-hidden="true" className={done ? "" : "writing"}>
          {text(done ? total : count)}
        </div>
      </div>
    </>
  );
}
