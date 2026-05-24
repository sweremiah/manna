export type PaletteId = "manna" | "olive" | "wine" | "ocean" | "lavender" | "pink";

export interface Palette {
  id: PaletteId;
  name: string;
  swatch: string;
  themeColor: string;
}

export const PALETTES: Palette[] = [
  { id: "manna", name: "Manna", swatch: "#f59e0b", themeColor: "#f59e0b" },
  { id: "olive", name: "Olive", swatch: "#10b981", themeColor: "#10b981" },
  { id: "wine", name: "Wine", swatch: "#f43f5e", themeColor: "#f43f5e" },
  { id: "ocean", name: "Ocean", swatch: "#0ea5e9", themeColor: "#0ea5e9" },
  { id: "lavender", name: "Lavender", swatch: "#8b5cf6", themeColor: "#8b5cf6" },
  { id: "pink", name: "Pink", swatch: "#ec4899", themeColor: "#ec4899" },
];

export const DEFAULT_PALETTE: PaletteId = "manna";

export const PALETTE_STORAGE_KEY = "manna-palette";

export function getPalette(id: PaletteId): Palette {
  return PALETTES.find((p) => p.id === id) ?? PALETTES[0];
}
