import { useEffect, useLayoutEffect } from "react";

// Server-rendered test snapshots have no layout or canvas to measure.
export const useLayout =
  typeof document === "undefined" ? useEffect : useLayoutEffect;
