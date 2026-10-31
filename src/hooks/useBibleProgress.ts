"use client";

import { useCallback, useEffect, useState } from "react";
import { BIBLE_BOOKS, TOTAL_CHAPTERS } from "@/data/bible";
import { localDay, readingStreak } from "@/lib/readingActivity";
import { STATE_KEY, changeChapters, emptyReadingData, loadReadingData, undoReading, validateReadingData, type ReadingData, type ReadingUndo } from "@/lib/readingData";

export function useBibleProgress() {
  const [data, setData] = useState(emptyReadingData);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [undo, setUndo] = useState<ReadingUndo | null>(null);
  const [today, setToday] = useState(() => localDay(new Date()));

  useEffect(() => {
    if (!undo) return;
    const timer = window.setTimeout(() => setUndo(null), 3000);
    return () => window.clearTimeout(timer);
  }, [undo]);

  const refresh = useCallback(() => {
    try { setData(loadReadingData(localStorage)); setStorageError(""); }
    catch { setStorageError("Your saved reading could not be loaded. Existing data has been left untouched. Try enabling browser storage or restore a backup."); }
    setToday(localDay(new Date()));
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.storageArea === localStorage && (event.key === STATE_KEY || event.key === null)) { refresh(); setUndo(null); }
    };
    const timer = window.setTimeout(refresh, 0);
    const dayTimer = window.setInterval(() => setToday(localDay(new Date())), 30_000);
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", refresh);
    return () => { clearTimeout(timer); clearInterval(dayTimer); window.removeEventListener("storage", onStorage); window.removeEventListener("focus", refresh); };
  }, [refresh]);

  async function commit(update: (current: ReadingData) => ReadingData, label?: string, restore = false) {
    try {
      if (!navigator.locks) throw new Error("Saving needs a current browser on HTTPS (or localhost). You can still export your reading.");
      await navigator.locks.request(STATE_KEY, () => {
        const current = restore ? emptyReadingData() : loadReadingData(localStorage);
        const next = update(current);
        // One atomic write, under a cross-tab lock, before publishing the new UI state.
        localStorage.setItem(STATE_KEY, JSON.stringify(next));
        setData(next);
        setUndo(label ? { revision: next.revision, previous: current, label } : null);
        setStorageError("");
        setToday(localDay(new Date()));
      });
      return true;
    } catch (error) {
      setStorageError(error instanceof Error ? error.message : "Your changes could not be saved. Please check browser storage and try again.");
      return false;
    }
  }

  function toggleChapter(name: string, index: number) {
    return commit(current => changeChapters(current, name, [index]), `${name} ${index + 1} updated`);
  }
  function markBookComplete(name: string, complete: boolean) {
    return commit(current => changeChapters(current, name, current.progress[name].map((_, index) => index), complete), `${name} marked ${complete ? "read" : "unread"}`);
  }
  function bookmarkBook(name: string, replace?: string) {
    return commit(current => {
      if (!BIBLE_BOOKS.some(book => book.name === name)) throw new Error("Unknown book.");
      let readingBooks = current.readingBooks;
      if (readingBooks.includes(name)) readingBooks = readingBooks.filter(book => book !== name);
      else if (replace && readingBooks.includes(replace)) readingBooks = readingBooks.map(book => book === replace ? name : book);
      else if (readingBooks.length < 3) readingBooks = [...readingBooks, name];
      else throw new Error("Your three reading spots are full. Choose a book to replace.");
      return { ...current, readingBooks, revision: crypto.randomUUID() };
    });
  }
  function undoLastReading() {
    return undo ? commit(current => undoReading(current, undo)) : Promise.resolve(false);
  }
  function exportReading() {
    return JSON.stringify({ ...loadReadingData(localStorage), exportedAt: new Date().toISOString() }, null, 2);
  }
  function importReading(backup: ReadingData) {
    const validated = validateReadingData(backup);
    return commit(() => ({ ...validated, revision: crypto.randomUUID() }), undefined, true);
  }

  const { progress, logs, readingBooks } = data;
  const bookStats = BIBLE_BOOKS.map(book => {
    const readChapters = progress[book.name].filter(Boolean).length;
    return { ...book, readChapters, percent: Math.round(readChapters / book.chapters * 100), nextChapter: progress[book.name].findIndex(read => !read) + 1,
      isComplete: readChapters === book.chapters, isFavorite: readingBooks.includes(book.name) };
  });
  const totalRead = bookStats.reduce((sum, book) => sum + book.readChapters, 0);
  return { progress, logs, readingBooks, isLoaded, storageError, today, toggleChapter, markBookComplete,
    bookmarkBook, bookStats, totalRead, totalChapters: TOTAL_CHAPTERS, undoLabel: undo?.label, undoLastReading, exportReading, importReading,
    overallPercent: Math.round(totalRead / TOTAL_CHAPTERS * 100),
    streak: readingStreak(logs.map(log => log.date), new Date(today + "T12:00:00")) };
}
