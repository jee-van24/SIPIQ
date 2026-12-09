// Each colorway re-themes the whole page (see [data-colorway] blocks in globals.css) and recolours the bottles.
// ink = colour of the printed logo, accent = touchscreen progress bar.
export const colorways = [
  { id: "glacier", name: "Glacier", hex: "#2fb59c", accent: "#087a67", ink: "#0c2723" },
  { id: "lilac", name: "Lilac", hex: "#a98ee6", accent: "#6d4fc2", ink: "#2a1f45" },
  { id: "blush", name: "Blush", hex: "#f2a3b8", accent: "#b53a62", ink: "#3d1a26" },
  { id: "sage", name: "Sage", hex: "#8dbe67", accent: "#4b7330", ink: "#22301a" },
] as const;

export type Colorway = (typeof colorways)[number];
export const COLORWAY_KEY = "sipiq-colorway";

// Runs before first paint so a returning visitor never sees the default theme flash.
export const colorwayBootScript = `try{var c=localStorage.getItem("${COLORWAY_KEY}");if(${JSON.stringify(
  colorways.map((c) => c.id),
)}.indexOf(c)>-1)document.documentElement.dataset.colorway=c}catch(e){}`;
