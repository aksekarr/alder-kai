import { Credit } from "./Credit";
import display from "./marks/Alder-Kai.svg";
import compact from "./marks/Alder-Kai-Compact.svg";
import monogram from "./marks/AK.svg";

export function Wordmark({ small = false }: { small?: boolean }) {
  return (
    <img
      className={small ? "signature compact" : "signature"}
      src={small ? compact : display}
      alt="Alder Kai"
    />
  );
}

export function Welcome({
  greeting,
  enter,
}: {
  greeting: string;
  enter: () => void;
}) {
  return (
    <div className="welcome">
      <h1>
        <Wordmark />
      </h1>
      <small className="brand-descriptor">Wealth Management</small>
      <p>{greeting}</p>
      <button
        type="button"
        onClick={enter}
        aria-label="Open the Alder Kai demo"
      >
        <img src={monogram} alt="" width={41} height={28} />
        <span>Enter</span>
      </button>
      <a className="mobile-tour" href="?banker&intro">
        Guided demo · 2 min <span aria-hidden="true">↗</span>
      </a>
      <small className="concept">Concept · Fictional data</small>
      <Credit />
    </div>
  );
}
