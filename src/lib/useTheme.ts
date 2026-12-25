import { useSyncExternalStore } from "react";
import { THEME_KEY, type Theme } from "./theme";

const listeners = new Set<() => void>();
const read = (): Theme => (document.documentElement.dataset.mode === "light" ? "light" : "dark");
const apply = (t: Theme) => {
  if (t === "light") document.documentElement.dataset.mode = "light";
  else delete document.documentElement.dataset.mode;
  listeners.forEach((fn) => fn());
};

export const setTheme = (t: Theme) => {
  try { localStorage.setItem(THEME_KEY, t); } catch { /* the theme still works until the page is closed */ }
  apply(t);
};

const subscribe = (fn: () => void) => {
  // Another tab switched the theme.
  const other = (e: StorageEvent) => { if (e.key === THEME_KEY) apply(e.newValue === "light" ? "light" : "dark"); };
  listeners.add(fn);
  window.addEventListener("storage", other);
  return () => { listeners.delete(fn); window.removeEventListener("storage", other); };
};

/** Current theme. The server always renders the dark one, the browser corrects it right after loading. */
export const useTheme = () => useSyncExternalStore(subscribe, read, (): Theme => "dark");
