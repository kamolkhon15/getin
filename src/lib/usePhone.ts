import { useSyncExternalStore } from "react";

/** Same breakpoint as Tailwind's `sm`. */
const QUERY = "(width < 40rem)";
const subscribe = (fn: () => void) => {
  const m = window.matchMedia(QUERY);
  m.addEventListener("change", fn);
  return () => m.removeEventListener("change", fn);
};

/**
 * True on phones, where a page may draw its own layout. Always false in the server HTML:
 * use it only in parts that render after `ready`, and CSS (`sm:hidden`) in the rest.
 */
export const usePhone = () => useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
