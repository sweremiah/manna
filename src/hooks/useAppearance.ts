"use client";

import { useSyncExternalStore } from "react";
import {
  APPEARANCE_STORAGE_KEY,
  DARK_MODE_QUERY,
  normalizeAppearance,
  type Appearance,
} from "@/theme/appearance";

const CHANGE_EVENT = "manna-appearance-change";
let transitionTimer: number | null = null;

function getAppearanceSnapshot(): Appearance {
  return normalizeAppearance(document.documentElement.dataset.appearance);
}

function getResolvedSnapshot(): "light" | "dark" {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerAppearance(): Appearance {
  return "system";
}

function getServerResolved(): "light" | "dark" {
  return "light";
}

function applyAppearance(appearance: Appearance) {
  const dark =
    appearance === "dark" ||
    (appearance === "system" && window.matchMedia(DARK_MODE_QUERY).matches);
  document.documentElement.dataset.appearance = appearance;
  document.documentElement.classList.toggle("dark", dark);
}

function subscribe(notify: () => void) {
  const media = window.matchMedia(DARK_MODE_QUERY);
  function handleSystemChange() {
    if (getAppearanceSnapshot() === "system") {
      applyAppearance("system");
      notify();
    }
  }
  function handleStorage(event: StorageEvent) {
    if (event.key !== APPEARANCE_STORAGE_KEY && event.key !== null) return;
    try {
      if (event.storageArea !== window.localStorage) return;
    } catch {
      return;
    }
    applyAppearance(normalizeAppearance(event.newValue));
    notify();
  }
  media.addEventListener("change", handleSystemChange);
  window.addEventListener("storage", handleStorage);
  window.addEventListener(CHANGE_EVENT, notify);
  applyAppearance(getAppearanceSnapshot());
  return () => {
    media.removeEventListener("change", handleSystemChange);
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(CHANGE_EVENT, notify);
  };
}

function setAppearance(appearance: Appearance) {
  applyAppearance(appearance);
  try {
    localStorage.setItem(APPEARANCE_STORAGE_KEY, appearance);
  } catch {
    // The selected appearance still applies for this session.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => { ready: Promise<void> };
};

function toggleTheme(origin?: { x: number; y: number }) {
  const next: Appearance = getResolvedSnapshot() === "dark" ? "light" : "dark";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion) {
    setAppearance(next);
    return;
  }

  const doc = document as ViewTransitionDocument;
  if (typeof doc.startViewTransition === "function") {
    const x = origin?.x ?? window.innerWidth / 2;
    const y = origin?.y ?? 0;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
    const transition = doc.startViewTransition(() => {
      setAppearance(next);
    });
    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 420,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {});
    return;
  }

  // Fallback for browsers without View Transitions API: brief CSS color crossfade.
  const root = document.documentElement;
  root.classList.add("theme-transitioning");
  setAppearance(next);
  if (transitionTimer !== null) window.clearTimeout(transitionTimer);
  transitionTimer = window.setTimeout(() => {
    root.classList.remove("theme-transitioning");
    transitionTimer = null;
  }, 320);
}

export function useAppearance() {
  const appearance = useSyncExternalStore(subscribe, getAppearanceSnapshot, getServerAppearance);
  const resolvedTheme = useSyncExternalStore(subscribe, getResolvedSnapshot, getServerResolved);
  return { appearance, resolvedTheme, setAppearance, toggleTheme };
}
