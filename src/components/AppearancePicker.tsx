"use client";

import { useAppearance } from "@/hooks/useAppearance";
import { normalizeAppearance } from "@/theme/appearance";

export function AppearancePicker() {
  const { appearance, setAppearance } = useAppearance();
  return (
    <select
      aria-label="Appearance"
      value={appearance}
      onChange={event => setAppearance(normalizeAppearance(event.target.value))}
      className="min-h-11 max-w-24 cursor-pointer rounded-lg border border-stone-200 bg-white px-2 py-1 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
    >
      <option value="system">System</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  );
}
