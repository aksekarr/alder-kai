import { useState } from "react";
import { useStored, save, stored } from "../storage";
import { seed, advance, type Case } from "./case";
export function useCase() {
  const [c] = useStored<Case>("finance.v1", seed);
  const [error, warn] = useState("");
  function commit(next: Case) {
    const latest = stored("finance.v1", seed);
    const ok =
      JSON.stringify(latest) === JSON.stringify(c) &&
      save("finance.v1", next, latest);
    warn(
      ok
        ? ""
        : "Couldn’t save this step. Refresh to check the case and try again.",
    );
    return ok;
  }
  return {
    c,
    error,
    commit,
    next: (patch: Partial<Omit<Case, "stage">> = {}) =>
      commit(advance(c, c.stage + 1, patch)),
  };
}
