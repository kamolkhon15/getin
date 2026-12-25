export type Theme = "dark" | "light";
export const THEME_KEY = "getin.theme.v1";
/** Browser bar color, the same as --paper in globals.css. */
export const BAR_COLOR: Record<Theme, string> = { dark: "#070b1c", light: "#faf7fb" };

/** Runs in <head> before the first paint, so a light page never flashes dark. */
export const THEME_SCRIPT = `try{if(localStorage.getItem("${THEME_KEY}")==="light")document.documentElement.dataset.mode="light"}catch(e){}`;
