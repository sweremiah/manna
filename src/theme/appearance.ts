export type Appearance = "light" | "dark" | "system";

export const APPEARANCE_STORAGE_KEY = "manna-theme";
export const DARK_MODE_QUERY = "(prefers-color-scheme: dark)";

export function normalizeAppearance(value: unknown): Appearance {
  return value === "light" || value === "dark" ? value : "system";
}

// Run before paint so a saved dark preference never starts with a light page.
export const appearanceInitScript = `
(function () {
  var appearance = "system";
  try {
    var saved = localStorage.getItem("${APPEARANCE_STORAGE_KEY}");
    if (saved === "light" || saved === "dark") appearance = saved;
  } catch (_) {}
  var dark = appearance === "dark" ||
    (appearance === "system" && window.matchMedia("${DARK_MODE_QUERY}").matches);
  document.documentElement.dataset.appearance = appearance;
  document.documentElement.classList.toggle("dark", dark);
})();
`;
