import { Credit } from "../Credit";
import { useState } from "react";
import { Wordmark } from "../Brand";
import { FullEssay } from "../Essay";
import { Flourish } from "../Flourish";
import { stored } from "../storage";

export function Recap() {
  const [still, pause] = useState(
    () =>
      stored("pause", false) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  return (
    <div role="main" className="recap">
      <Wordmark small />
      <Flourish still={still} theme={1} />
      <h1>
        One relationship.
        <br />
        Two perspectives.
      </h1>
      <p>
        Eleanor could see when Alexander’s cash might run short. Alexander could
        see what the extra borrowing would mean for his investments.
      </p>
      <p>
        They shared one request. Each saw the part they needed to make their
        next decision.
      </p>
      <details
        onToggle={(e) => {
          if (e.currentTarget.open)
            e.currentTarget.scrollIntoView({ block: "start" });
        }}
      >
        <summary>The thinking behind Alder Kai</summary>
        <div className="recap-essay">
          <FullEssay />
        </div>
      </details>
      <a href="?client#/home">Explore the client app ↗</a>
      <a href="?banker">Return to the relationship manager ↗</a>
      <Credit />
      <button onClick={() => pause(!still)}>
        {still ? "Play" : "Pause"} motion
      </button>
    </div>
  );
}
