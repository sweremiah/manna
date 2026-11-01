"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { SwatchIcon, CheckIcon } from "@heroicons/react/24/outline";
import { usePalette } from "@/hooks/usePalette";
import { PALETTES } from "@/theme/palettes";
import { AppearancePicker } from "@/components/AppearancePicker";

export function PalettePicker() {
  const { paletteId, setPalette } = usePalette();
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Themes and appearance"
        aria-expanded={open}
        aria-controls="theme-settings"
        className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 px-2 py-1 rounded-lg text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
      >
        <span
          className="w-3.5 h-3.5 rounded-full ring-1 ring-stone-300 dark:ring-stone-600 shrink-0"
          style={{ backgroundColor: PALETTES.find((p) => p.id === paletteId)?.swatch }}
        />
        <SwatchIcon className="w-4 h-4" />
        <span className="text-xs font-medium">Themes</span>
      </button>

        <motion.div
          initial={false}
          animate={open
            ? { opacity: 1, y: 0, scale: 1, visibility: "visible" }
            : { opacity: 0, y: reduceMotion ? 0 : -6, scale: reduceMotion ? 1 : 0.98, transitionEnd: { visibility: "hidden" } }}
          transition={{ duration: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
          style={{ transformOrigin: "top right" }}
          inert={!open}
          aria-hidden={!open}
          id="theme-settings"
          role="region"
          aria-label="Themes and appearance"
          className="absolute right-0 top-full mt-1.5 z-20 w-56 max-w-[calc(100vw-2rem)] py-1 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 shadow-lg shadow-stone-200/50 dark:shadow-black/40"
        >
          <div className="flex items-center justify-between gap-3 border-b border-stone-200 px-3 py-2 dark:border-stone-700">
            <span className="text-xs font-medium text-stone-600 dark:text-stone-300">Appearance</span>
            <AppearancePicker />
          </div>
          <p className="px-3 pt-2 pb-1 text-xs font-medium text-stone-500 dark:text-stone-400">Color theme</p>
          {PALETTES.map((palette) => {
            const isActive = palette.id === paletteId;
            return (
              <button
                key={palette.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  setPalette(palette.id);
                }}
                className={`w-full min-h-9 flex items-center gap-2.5 px-3 py-1.5 text-sm transition-colors ${
                  isActive
                    ? "bg-primary-50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-400"
                    : "text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800"
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full shrink-0 ${
                    isActive ? "ring-2 ring-primary-400 ring-offset-1 dark:ring-offset-stone-900" : ""
                  }`}
                  style={{ backgroundColor: palette.swatch }}
                />
                <span className="flex-1 text-left font-medium">{palette.name}</span>
                {isActive && <CheckIcon className="w-4 h-4 shrink-0" />}
              </button>
            );
          })}
        </motion.div>
    </div>
  );
}
