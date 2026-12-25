import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (fn: () => void) => {
  const m = window.matchMedia(QUERY);
  m.addEventListener("change", fn);
  return () => m.removeEventListener("change", fn);
};

/** True when the visitor asked for less motion. Always false in the server HTML, so the first render matches it. */
export const useCalm = () => useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
