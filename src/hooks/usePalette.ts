"use client";

import { useState, useEffect, useCallback } from "react";
import {
  DEFAULT_PALETTE,
  PALETTE_STORAGE_KEY,
  PaletteId,
  getPalette,
} from "@/theme/palettes";

function applyPalette(id: PaletteId) {
  document.documentElement.dataset.palette = id;

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", getPalette(id).themeColor);
  }
}

export function usePalette() {
  const [paletteId, setPaletteIdState] = useState<PaletteId>(DEFAULT_PALETTE);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(PALETTE_STORAGE_KEY) as PaletteId | null;
      const id =
        stored && getPalette(stored as PaletteId).id === stored
          ? stored
          : DEFAULT_PALETTE;
      setPaletteIdState(id);
      applyPalette(id);
    } catch {
      applyPalette(DEFAULT_PALETTE);
    }
    setIsLoaded(true);
  }, []);

  const setPalette = useCallback((id: PaletteId) => {
    setPaletteIdState(id);
    applyPalette(id);
    try {
      localStorage.setItem(PALETTE_STORAGE_KEY, id);
    } catch {
      // ignore storage errors
    }
  }, []);

  return { paletteId, setPalette, isLoaded, palette: getPalette(paletteId) };
}
