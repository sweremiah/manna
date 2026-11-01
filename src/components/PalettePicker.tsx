"use client";

import { useEffect, useRef, useState } from "react";
import { SwatchIcon, CheckIcon } from "@heroicons/react/24/outline";
import { usePalette } from "@/hooks/usePalette";
import { PALETTES } from "@/theme/palettes";

export function PalettePicker() {
  const { paletteId, setPalette } = usePalette();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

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
      if (event.key === "Escape") setOpen(false);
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
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Choose color palette"
        aria-expanded={open}
        aria-haspopup="listbox"
        className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 px-2 py-1 rounded-lg text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
      >
        <span
          className="w-3.5 h-3.5 rounded-full ring-1 ring-stone-300 dark:ring-stone-600 shrink-0"
          style={{ backgroundColor: PALETTES.find((p) => p.id === paletteId)?.swatch }}
        />
        <SwatchIcon className="w-4 h-4" />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Color palettes"
          className="absolute right-0 top-full mt-1.5 z-20 min-w-[9.5rem] py-1.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 shadow-lg shadow-stone-200/50 dark:shadow-black/40"
        >
          {PALETTES.map((palette) => {
            const isActive = palette.id === paletteId;
            return (
              <button
                key={palette.id}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={() => {
                  setPalette(palette.id);
                  setOpen(false);
                }}
                className={`w-full min-h-11 flex items-center gap-2.5 px-3 py-2 text-sm transition-colors ${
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
        </div>
      )}
    </div>
  );
}
