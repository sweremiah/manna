"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { BIBLE_BOOKS, TOTAL_CHAPTERS } from "@/data/bible";

const STORAGE_KEY = "bible-reading-progress";
const LOGS_KEY = "bible-reading-logs";
const FAVORITES_KEY = "bible-reading-favorites";

export type ReadingProgress = Record<string, boolean[]>;

export interface LogEntry {
  id: string;
  bookName: string;
  chapterIndex: number;
  date: string; // ISO string
  note?: string;
}

function getInitialProgress(): ReadingProgress {
  const progress: ReadingProgress = {};
  BIBLE_BOOKS.forEach((book) => {
    progress[book.name] = Array(book.chapters).fill(false);
  });
  return progress;
}

export function useBibleProgress() {
  const [progress, setProgress] = useState<ReadingProgress>(() => getInitialProgress());
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as ReadingProgress;
        const merged = getInitialProgress();
        Object.keys(parsed).forEach((book) => {
          if (merged[book]) merged[book] = parsed[book];
        });
        setProgress(merged);
      }

      const storedLogs = localStorage.getItem(LOGS_KEY);
      if (storedLogs) {
        setLogs(JSON.parse(storedLogs));
      }

      const storedFavs = localStorage.getItem(FAVORITES_KEY);
      if (storedFavs) {
        setFavorites(JSON.parse(storedFavs));
      }
    } catch {}
    setIsLoaded(true);
  }, []);

  const saveProgress = useCallback((next: ReadingProgress) => {
    setProgress(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const saveLogs = useCallback((next: LogEntry[]) => {
    setLogs(next);
    localStorage.setItem(LOGS_KEY, JSON.stringify(next));
  }, []);

  const saveFavorites = useCallback((next: string[]) => {
    setFavorites(next);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  }, []);

  const toggleChapter = useCallback(
    (bookName: string, chapterIndex: number) => {
      setProgress((prev) => {
        const next = { ...prev, [bookName]: [...prev[bookName]] };
        const isNowRead = !next[bookName][chapterIndex];
        next[bookName][chapterIndex] = isNowRead;
        
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));

        if (isNowRead) {
          // Add log
          setLogs((prevLogs) => {
            const newLog: LogEntry = {
              id: crypto.randomUUID(),
              bookName,
              chapterIndex,
              date: new Date().toISOString(),
            };
            const nextLogs = [newLog, ...prevLogs];
            localStorage.setItem(LOGS_KEY, JSON.stringify(nextLogs));
            return nextLogs;
          });
        }

        return next;
      });
    },
    []
  );

  const markBookComplete = useCallback(
    (bookName: string, complete: boolean) => {
      setProgress((prev) => {
        const next = {
          ...prev,
          [bookName]: prev[bookName].map(() => complete),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));

        if (complete) {
          // Add logs for all chapters that weren't read yet
          setLogs((prevLogs) => {
            const now = new Date().toISOString();
            const newLogs: LogEntry[] = [];
            prev[bookName].forEach((wasRead, i) => {
              if (!wasRead) {
                newLogs.push({
                  id: crypto.randomUUID(),
                  bookName,
                  chapterIndex: i,
                  date: now,
                });
              }
            });
            const nextLogs = [...newLogs, ...prevLogs];
            localStorage.setItem(LOGS_KEY, JSON.stringify(nextLogs));
            return nextLogs;
          });
        }

        return next;
      });
    },
    []
  );

  const toggleFavorite = useCallback((bookName: string) => {
    setFavorites((prev) => {
      const next = prev.includes(bookName)
        ? prev.filter((b) => b !== bookName)
        : [...prev, bookName];
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const updateLog = useCallback((id: string, updates: Partial<LogEntry>) => {
    setLogs((prev) => {
      const next = prev.map((l) => (l.id === id ? { ...l, ...updates } : l));
      localStorage.setItem(LOGS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const deleteLog = useCallback((id: string) => {
    setLogs((prev) => {
      const next = prev.filter((l) => l.id !== id);
      localStorage.setItem(LOGS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const resetAll = useCallback(() => {
    const fresh = getInitialProgress();
    saveProgress(fresh);
    saveLogs([]);
    saveFavorites([]);
  }, [saveProgress, saveLogs, saveFavorites]);

  const totalRead = Object.values(progress)
    .flat()
    .filter(Boolean).length;

  const overallPercent = Math.round((totalRead / TOTAL_CHAPTERS) * 100);

  const streak = useMemo(() => {
    if (logs.length === 0) return 0;
    
    // Get unique dates (YYYY-MM-DD)
    const dates = Array.from(new Set(logs.map(l => l.date.split('T')[0]))).sort((a, b) => b.localeCompare(a));
    
    if (dates.length === 0) return 0;

    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    
    // If the most recent log isn't today or yesterday, streak is broken
    if (dates[0] !== today && dates[0] !== yesterday) return 0;

    let currentStreak = 0;
    let checkDate = new Date(dates[0]);

    for (const dateStr of dates) {
      const d = new Date(dateStr);
      const diff = Math.floor((checkDate.getTime() - d.getTime()) / 86400000);
      
      if (diff === 0) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
    
    return currentStreak;
  }, [logs]);

  const bookStats = BIBLE_BOOKS.map((book) => {

    const read = (progress[book.name] || []).filter(Boolean).length;
    return {
      ...book,
      readChapters: read,
      percent: Math.round((read / book.chapters) * 100),
      isComplete: read === book.chapters,
      isFavorite: favorites.includes(book.name),
    };
  });

  return {
    progress,
    logs,
    favorites,
    isLoaded,
    toggleChapter,
    markBookComplete,
    toggleFavorite,
    updateLog,
    deleteLog,
    resetAll,
    totalRead,
    totalChapters: TOTAL_CHAPTERS,
    overallPercent,
    streak,
    bookStats,
  };
}

