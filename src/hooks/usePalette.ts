"use client";

import { useEffect, useSyncExternalStore } from "react";
import { DEFAULT_PALETTE, PALETTE_STORAGE_KEY, PaletteId, getPalette } from "@/theme/palettes";

const CHANGE_EVENT = "manna-palette-change";
function snapshot(): PaletteId {
  const id = document.documentElement.dataset.palette as PaletteId;
  return getPalette(id).id;
}
function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === PALETTE_STORAGE_KEY || event.key === null) {
      document.documentElement.dataset.palette = getPalette(event.newValue as PaletteId).id;
      notify();
    }
  };
  window.addEventListener(CHANGE_EVENT, notify);
  window.addEventListener("storage", onStorage);
  return () => { window.removeEventListener(CHANGE_EVENT, notify); window.removeEventListener("storage", onStorage); };
}
export function usePalette() {
  const paletteId = useSyncExternalStore(subscribe, snapshot, () => DEFAULT_PALETTE);
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", getPalette(paletteId).themeColor);
  }, [paletteId]);
  function setPalette(id: PaletteId) {
    document.documentElement.dataset.palette = id;
    try { localStorage.setItem(PALETTE_STORAGE_KEY, id); } catch { /* The selected palette still applies for this session. */ }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }
  return { paletteId, setPalette, palette: getPalette(paletteId) };
}
