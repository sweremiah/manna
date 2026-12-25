"use client";

import type { MouseEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MoonIcon, SunIcon } from "@heroicons/react/24/outline";
import { useAppearance } from "@/hooks/useAppearance";

export function ThemeToggle() {
  const { resolvedTheme, toggleTheme } = useAppearance();
  const reduceMotion = useReducedMotion();
  const isDark = resolvedTheme === "dark";

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX || rect.left + rect.width / 2;
    const y = event.clientY || rect.top + rect.height / 2;
    toggleTheme({ x, y });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="relative flex min-h-11 min-w-11 items-center justify-center overflow-hidden rounded-xl text-stone-600 transition-colors hover:bg-stone-200/70 hover:text-stone-900 active:scale-95 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-stone-100"
    >
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span
            key="sun"
            initial={reduceMotion ? false : { rotate: -75, scale: 0.6, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={reduceMotion ? undefined : { rotate: 75, scale: 0.6, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center justify-center"
          >
            <SunIcon aria-hidden="true" className="h-5 w-5" />
          </motion.span>
        ) : (
          <motion.span
            key="moon"
            initial={reduceMotion ? false : { rotate: 75, scale: 0.6, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={reduceMotion ? undefined : { rotate: -75, scale: 0.6, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center justify-center"
          >
            <MoonIcon aria-hidden="true" className="h-5 w-5" />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
