"use client";

import { useSyncExternalStore } from "react";
import {
  APPEARANCE_STORAGE_KEY,
  DARK_MODE_QUERY,
  normalizeAppearance,
  type Appearance,
} from "@/theme/appearance";

const CHANGE_EVENT = "manna-appearance-change";

function getSnapshot(): Appearance {
  return normalizeAppearance(document.documentElement.dataset.appearance);
}

function getServerSnapshot(): Appearance {
  return "system";
}

function applyAppearance(appearance: Appearance) {
  const dark = appearance === "dark" ||
    (appearance === "system" && window.matchMedia(DARK_MODE_QUERY).matches);
  document.documentElement.dataset.appearance = appearance;
  document.documentElement.classList.toggle("dark", dark);
}

function subscribe(notify: () => void) {
  const media = window.matchMedia(DARK_MODE_QUERY);
  function handleSystemChange() {
    if (getSnapshot() === "system") applyAppearance("system");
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
  applyAppearance(getSnapshot());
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

export function useAppearance() {
  const appearance = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return { appearance, setAppearance };
}
