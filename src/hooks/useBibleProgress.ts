"use client";

import { useCallback, useEffect, useState } from "react";
import { BIBLE_BOOKS, TOTAL_CHAPTERS } from "@/data/bible";
import { earliestReadingDay, localDay, readingStreak } from "@/lib/readingActivity";
import {
  STATE_KEY,
  changeChapters,
  emptyReadingData,
  loadReadingData,
  makeId,
  serializeReadingData,
  undoReading,
  validateReadingData,
  type ReadingData,
  type ReadingUndo,
} from "@/lib/readingData";

const UNDO_TIMEOUT_MS = 8000;

export function useBibleProgress() {
  const [data, setData] = useState(emptyReadingData);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [undo, setUndo] = useState<ReadingUndo | null>(null);
  const [undoPaused, setUndoPaused] = useState(false);
  const [today, setToday] = useState(() => localDay(new Date()));

  useEffect(() => {
    if (!undo || undoPaused) return;
    const timer = window.setTimeout(() => setUndo(null), UNDO_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [undo, undoPaused]);

  // Clean up any legacy offline Service Worker registrations and caches from earlier builds.
  useEffect(() => {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .getRegistrations()
      .then(registrations => Promise.all(registrations.map(reg => reg.unregister())))
      .catch(() => {});
    if (typeof caches !== "undefined") {
      caches
        .keys()
        .then(keys => Promise.all(keys.filter(k => k.startsWith("manna-offline-")).map(k => caches.delete(k))))
        .catch(() => {});
    }
  }, []);

  const refresh = useCallback(() => {
    try {
      setData(loadReadingData(localStorage));
      setStorageError("");
    } catch {
      setStorageError(
        "Your saved reading could not be loaded. Existing data has been left untouched. Try enabling browser storage or restoring a backup from Settings."
      );
    }
    setToday(localDay(new Date()));
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.storageArea === localStorage && (event.key === STATE_KEY || event.key === null)) {
        refresh();
        setUndo(null);
      }
    };
    const timer = window.setTimeout(refresh, 0);
    const dayTimer = window.setInterval(() => setToday(localDay(new Date())), 30_000);
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", refresh);
    return () => {
      clearTimeout(timer);
      clearInterval(dayTimer);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", refresh);
    };
  }, [refresh]);

  async function commit(
    update: (current: ReadingData) => ReadingData,
    label?: string | ((current: ReadingData, next: ReadingData) => string),
    restore = false
  ) {
    const run = () => {
      const current = restore ? emptyReadingData() : loadReadingData(localStorage);
      const next = update(current);
      localStorage.setItem(STATE_KEY, serializeReadingData(next));
      const resolvedLabel = typeof label === "function" ? label(current, next) : label;
      setData(next);
      setUndoPaused(false);
      setUndo(resolvedLabel ? { revision: next.revision, previous: current, label: resolvedLabel } : null);
      setStorageError("");
      setToday(localDay(new Date()));
    };

    try {
      if (typeof navigator !== "undefined" && navigator.locks) {
        await navigator.locks.request(STATE_KEY, run);
      } else {
        // Fallback for non-secure contexts (e.g. HTTP LAN testing) or older WebViews.
        run();
      }
      return true;
    } catch (error) {
      setStorageError(
        error instanceof Error
          ? error.message
          : "Your changes could not be saved. Please check browser storage and try again."
      );
      return false;
    }
  }

  function toggleChapter(name: string, index: number) {
    return commit(
      current => changeChapters(current, name, [index]),
      (_current, next) => `${name} ${index + 1} marked ${next.progress[name][index] ? "read" : "unread"}`
    );
  }

  function markChapterRead(name: string, index: number) {
    return commit(
      current => changeChapters(current, name, [index], true),
      `${name} ${index + 1} marked read`
    );
  }

  function markBookComplete(name: string, complete: boolean) {
    return commit(
      current => changeChapters(current, name, current.progress[name].map((_, index) => index), complete),
      `${name} marked ${complete ? "read" : "unread"}`
    );
  }

  function bookmarkBook(name: string, replace?: string) {
    return commit(current => {
      if (!BIBLE_BOOKS.some(book => book.name === name)) throw new Error("Unknown book.");
      let readingBooks = current.readingBooks;
      if (readingBooks.includes(name)) readingBooks = readingBooks.filter(book => book !== name);
      else if (replace && readingBooks.includes(replace)) readingBooks = readingBooks.map(book => (book === replace ? name : book));
      else if (readingBooks.length < 3) readingBooks = [...readingBooks, name];
      else throw new Error("Your three reading spots are full. Choose a book to replace.");
      return { ...current, readingBooks, revision: makeId() };
    });
  }

  function undoLastReading() {
    return undo ? commit(current => undoReading(current, undo)) : Promise.resolve(false);
  }

  function dismissUndo() {
    setUndo(null);
    setUndoPaused(false);
  }

  function exportReading() {
    return serializeReadingData(
      loadReadingData(localStorage),
      { exportedAt: new Date().toISOString() },
      true
    );
  }

  function importReading(backup: ReadingData) {
    const validated = validateReadingData(backup);
    return commit(() => ({ ...validated, revision: makeId() }), undefined, true);
  }

  const { progress, logs, readingBooks } = data;
  const bookStats = BIBLE_BOOKS.map(book => {
    const readChapters = progress[book.name].filter(Boolean).length;
    return {
      ...book,
      readChapters,
      percent: Math.round((readChapters / book.chapters) * 100),
      nextChapter: progress[book.name].findIndex(read => !read) + 1,
      isComplete: readChapters === book.chapters,
      isFavorite: readingBooks.includes(book.name),
    };
  });
  const totalRead = bookStats.reduce((sum, book) => sum + book.readChapters, 0);
  const earliestDay = earliestReadingDay(logs.map(log => log.date));

  return {
    progress,
    logs,
    readingBooks,
    isLoaded,
    storageError,
    today,
    earliestDay,
    toggleChapter,
    markChapterRead,
    markBookComplete,
    bookmarkBook,
    bookStats,
    totalRead,
    totalChapters: TOTAL_CHAPTERS,
    undoLabel: undo?.label,
    undoLastReading,
    dismissUndo,
    setUndoPaused,
    exportReading,
    importReading,
    overallPercent: Math.round((totalRead / TOTAL_CHAPTERS) * 100),
    streak: readingStreak(logs.map(log => log.date), new Date(today + "T12:00:00")),
  };
}
