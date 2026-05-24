"use client";

import { useState, useMemo } from "react";
import { useBibleProgress, LogEntry } from "@/hooks/useBibleProgress";
import { BookCard } from "@/components/BookCard";
import { ProgressRing } from "@/components/ProgressRing";
import { PalettePicker } from "@/components/PalettePicker";
import { BIBLE_BOOKS } from "@/data/bible";
import {
  PencilIcon,
  TrashIcon,
  ChevronRightIcon,
  CalendarIcon,
  BookOpenIcon,
  ClockIcon,
  FireIcon
} from "@heroicons/react/24/outline";

type Filter = "all" | "Old Testament" | "New Testament";
type Tab = "books" | "logs";

export default function Home() {
  const {
    progress,
    logs,
    isLoaded,
    toggleChapter,
    markBookComplete,
    toggleFavorite,
    updateLog,
    deleteLog,
    resetAll,
    totalRead,
    totalChapters,
    overallPercent,
    streak,
    bookStats,
  } = useBibleProgress();

  const [activeTab, setActiveTab] = useState<Tab>("books");
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [editingLog, setEditingLog] = useState<LogEntry | null>(null);


  const filtered = useMemo(() => {
    const list = bookStats.filter((b) => {
      const matchesFilter = filter === "all" || b.testament === filter;
      const matchesSearch = b.name.toLowerCase().includes(search.toLowerCase());
      return matchesFilter && matchesSearch;
    });

    return [...list].sort((a, b) => {
      if (a.isFavorite && !b.isFavorite) return -1;
      if (!a.isFavorite && b.isFavorite) return 1;
      return 0;
    });
  }, [bookStats, filter, search]);
  const otStats = useMemo(() => {
    const ot = bookStats.filter((b) => b.testament === "Old Testament");
    const read = ot.reduce((s, b) => s + b.readChapters, 0);
    const total = ot.reduce((s, b) => s + b.chapters, 0);
    return { read, total, percent: Math.round((read / total) * 100) };
  }, [bookStats]);

  const ntStats = useMemo(() => {
    const nt = bookStats.filter((b) => b.testament === "New Testament");
    const read = nt.reduce((s, b) => s + b.readChapters, 0);
    const total = nt.reduce((s, b) => s + b.chapters, 0);
    return { read, total, percent: Math.round((read / total) * 100) };
  }, [bookStats]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-stone-50 dark:bg-stone-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-stone-50/80 dark:bg-stone-950/80 backdrop-blur-sm border-b border-stone-200 dark:border-stone-800">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">🍞</span>
            <h1 className="font-bold text-lg text-stone-800 dark:text-stone-100">
              Manna
            </h1>
            <PalettePicker />
          </div>
          <div className="flex items-center gap-2 bg-primary-50 dark:bg-primary-950/30 px-3 py-1.5 rounded-full border border-primary-100 dark:border-primary-900/50 shadow-sm transition-all hover:scale-105 active:scale-95">
            <FireIcon className={`w-4 h-4 ${streak > 0 ? "text-orange-500 fill-orange-500 animate-pulse" : "text-stone-300 dark:text-stone-600"}`} />
            <span className={`text-sm font-bold ${streak > 0 ? "text-primary-700 dark:text-primary-400" : "text-stone-400 dark:text-stone-500"}`}>
              {streak} {streak === 1 ? "Day" : "Days"}
            </span>
          </div>

        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6 pb-24">
        {/* Tab Switcher */}
        <div className="flex bg-stone-200/50 dark:bg-stone-900 p-1 rounded-2xl">
          <button
            onClick={() => setActiveTab("books")}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === "books"
              ? "bg-white dark:bg-stone-800 text-primary-600 dark:text-primary-400 shadow-sm"
              : "text-stone-500 hover:text-stone-700 dark:hover:text-stone-300"
              }`}
          >
            <BookOpenIcon className="w-4 h-4" />
            Books
          </button>
          <button
            onClick={() => setActiveTab("logs")}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === "logs"
              ? "bg-white dark:bg-stone-800 text-primary-600 dark:text-primary-400 shadow-sm"
              : "text-stone-500 hover:text-stone-700 dark:hover:text-stone-300"
              }`}
          >
            <ClockIcon className="w-4 h-4" />
            Logs
          </button>
        </div>

        {activeTab === "books" ? (
          <>
            {/* Overall progress card */}
            <div className="rounded-3xl bg-gradient-to-br from-primary-500 to-primary-600 p-6 text-white shadow-xl shadow-primary-200 dark:shadow-primary-900/20">
              <div className="flex items-center gap-6">
                <div className="relative">
                  <ProgressRing percent={overallPercent} size={100} strokeWidth={7} />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold text-white">{overallPercent}%</span>
                  </div>
                </div>
                <div>
                  <p className="text-primary-100 text-sm mb-1">Overall Progress</p>
                  <p className="text-3xl font-bold">
                    {totalRead}
                    <span className="text-xl font-normal text-primary-200">/{totalChapters}</span>
                  </p>
                  <p className="text-primary-100 text-sm mt-1">chapters read</p>
                </div>


              </div>

              {/* OT / NT sub-stats */}
              <div className="mt-5 grid grid-cols-2 gap-3">
                {[
                  { label: "Old Testament", ...otStats },
                  { label: "New Testament", ...ntStats },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white/20 rounded-2xl p-3 backdrop-blur-sm">
                    <p className="text-xs text-primary-100 mb-1">{stat.label}</p>
                    <div className="flex items-end justify-between">
                      <span className="text-lg font-bold">{stat.percent}%</span>
                      <span className="text-xs text-primary-200">
                        {stat.read}/{stat.total}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 rounded-full bg-white/30 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-white transition-all duration-500"
                        style={{ width: `${stat.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Search + Filter */}
            <div className="space-y-3">
              <div className="relative">
                <input
                  type="search"
                  placeholder="Search books..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-sm placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition-all shadow-sm"
                />
              </div>
              <div className="flex gap-2">
                {(["all", "Old Testament", "New Testament"] as Filter[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${filter === f
                      ? "bg-stone-800 dark:bg-stone-100 text-white dark:text-stone-900 shadow-md scale-[1.02]"
                      : "bg-white dark:bg-stone-900 text-stone-500 dark:text-stone-400 border border-stone-200 dark:border-stone-800 hover:border-primary-300"
                      }`}
                  >
                    {f === "all" ? "All" : f.replace(" Testament", "")}
                  </button>
                ))}
              </div>
            </div>

            {/* Book list */}
            <div className="space-y-3">
              {filtered.length === 0 ? (
                <div className="py-20 text-center">
                  <span className="text-4xl mb-4 block">🔍</span>
                  <p className="text-stone-400">No books found matching your search.</p>
                </div>
              ) : (
                filtered.map((book) => (
                  <BookCard
                    key={book.name}
                    name={book.name}
                    chapters={book.chapters}
                    readChapters={book.readChapters}
                    percent={book.percent}
                    isComplete={book.isComplete}
                    isFavorite={book.isFavorite}
                    chapterStates={progress[book.name] || []}
                    onToggleChapter={(i) => toggleChapter(book.name, i)}
                    onToggleBook={(complete) => markBookComplete(book.name, complete)}
                    onToggleFavorite={() => toggleFavorite(book.name)}
                  />
                ))
              )}
            </div>
          </>
        ) : (
          /* Logs view */
          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <h2 className="font-bold text-stone-800 dark:text-stone-100 flex items-center gap-2">
                Reading History
                <span className="text-xs font-normal text-stone-400 bg-stone-100 dark:bg-stone-800 px-2 py-0.5 rounded-full">
                  {logs.length} entries
                </span>
              </h2>
            </div>

            {logs.length === 0 ? (
              <div className="py-20 text-center bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800">
                <span className="text-4xl mb-4 block">📖</span>
                <p className="text-stone-500 dark:text-stone-400">Your reading logs will appear here.</p>
                <button
                  onClick={() => setActiveTab("books")}
                  className="mt-4 text-sm font-semibold text-primary-600 dark:text-primary-400 hover:underline"
                >
                  Start reading now
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="group bg-white dark:bg-stone-900 p-4 rounded-2xl border border-stone-100 dark:border-stone-800 flex items-center justify-between hover:border-primary-200 dark:hover:border-primary-900/50 transition-all shadow-sm"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary-50 dark:bg-primary-950/30 flex items-center justify-center text-primary-600 dark:text-primary-400 shrink-0">
                        <CalendarIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-sm text-stone-800 dark:text-stone-100">
                            {log.bookName} {log.chapterIndex + 1}
                          </h3>
                        </div>
                        <p className="text-xs text-stone-400 mt-0.5">
                          {new Date(log.date).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                        {log.note && (
                          <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 italic">
                            "{log.note}"
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => setEditingLog(log)}
                        className="p-2 text-stone-400 hover:text-primary-500 transition-colors"
                        title="Edit log"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteLog(log.id)}
                        className="p-2 text-stone-400 hover:text-red-500 transition-colors"
                        title="Delete log"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Edit Log Modal */}
      {editingLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="bg-white dark:bg-stone-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-stone-200 dark:border-stone-800">
            <h2 className="font-bold text-xl mb-1 text-stone-800 dark:text-stone-100">Edit Log Entry</h2>
            <p className="text-stone-400 text-xs mb-6 uppercase tracking-wider font-semibold">
              {editingLog.bookName} Chapter {editingLog.chapterIndex + 1}
            </p>

            <div className="space-y-4 mb-8">
              <div>
                <label className="block text-xs font-bold text-stone-500 dark:text-stone-400 uppercase mb-1.5 ml-1">
                  Date & Time
                </label>
                <input
                  type="datetime-local"
                  defaultValue={new Date(editingLog.date).toISOString().slice(0, 16)}
                  onChange={(e) => setEditingLog({ ...editingLog, date: new Date(e.target.value).toISOString() })}
                  className="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-sm focus:ring-2 focus:ring-primary-400 focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-500 dark:text-stone-400 uppercase mb-1.5 ml-1">
                  Note (optional)
                </label>
                <textarea
                  placeholder="How was your reading today?"
                  defaultValue={editingLog.note}
                  onChange={(e) => setEditingLog({ ...editingLog, note: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-sm focus:ring-2 focus:ring-primary-400 focus:border-transparent outline-none h-24 resize-none"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setEditingLog(null)}
                className="flex-1 py-3 rounded-2xl border border-stone-200 dark:border-stone-800 text-sm font-bold hover:bg-stone-50 dark:hover:bg-stone-800 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  updateLog(editingLog.id, { date: editingLog.date, note: editingLog.note });
                  setEditingLog(null);
                }}
                className="flex-1 py-3 rounded-2xl bg-primary-500 text-white text-sm font-bold hover:bg-primary-600 transition-all shadow-lg shadow-primary-200 dark:shadow-primary-900/20"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset confirmation modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="bg-white dark:bg-stone-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-stone-200 dark:border-stone-800">
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-red-600 dark:text-red-400 mb-4 mx-auto">
              <TrashIcon className="w-6 h-6" />
            </div>
            <h2 className="font-bold text-xl mb-2 text-center">Reset everything?</h2>
            <p className="text-stone-500 dark:text-stone-400 text-sm mb-8 text-center px-4">
              This will clear all your reading progress, history logs, and favorites. This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-3 rounded-2xl border border-stone-200 dark:border-stone-800 text-sm font-bold hover:bg-stone-50 dark:hover:bg-stone-800 transition-all"
              >
                Go back
              </button>
              <button
                onClick={() => {
                  resetAll();
                  setShowResetConfirm(false);
                }}
                className="flex-1 py-3 rounded-2xl bg-red-500 text-white text-sm font-bold hover:bg-red-600 transition-all"
              >
                Yes, Reset
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
