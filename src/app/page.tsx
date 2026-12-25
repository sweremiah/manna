"use client";
// made by Jeremiah Manalang
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useBibleProgress } from "@/hooks/useBibleProgress";
import { BookCard } from "@/components/BookCard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SettingsDialog } from "@/components/SettingsDialog";
import { QuickLogDialog } from "@/components/QuickLogDialog";
import { ReadingHeatmapDialog } from "@/components/ReadingHeatmapDialog";
import { localDay } from "@/lib/readingActivity";
import { slugifyId } from "@/lib/readingData";
import { BookmarkIcon as BookmarkSolid } from "@heroicons/react/24/solid";
import {
  BookOpenIcon,
  CheckIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

type Filter = "all" | "Old Testament" | "New Testament";
const surface = "rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900";

export default function Home() {
  const reduceMotion = useReducedMotion();
  const {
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
    totalChapters,
    overallPercent,
    streak,
    undoLabel,
    undoLastReading,
    dismissUndo,
    setUndoPaused,
    exportReading,
    importReading,
  } = useBibleProgress();

  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [expandedBook, setExpandedBook] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [pendingBook, setPendingBook] = useState<string | null>(null);
  const [celebrating, setCelebrating] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const replaceDialog = useRef<HTMLDialogElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const booksSection = useRef<HTMLElement>(null);
  const focusTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (focusTimer.current !== null) window.clearTimeout(focusTimer.current);
    };
  }, []);

  const activeBooks = readingBooks.flatMap(name => bookStats.filter(book => book.name === name));
  const filtered = bookStats
    .filter(
      book =>
        (filter === "all" || book.testament === filter) &&
        book.name.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => Number(b.isFavorite) - Number(a.isFavorite));

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today + "T12:00:00");
    date.setDate(date.getDate() - 6 + index);
    const key = localDay(date);
    return { date, key, entries: logs.filter(log => localDay(new Date(log.date)) === key) };
  });
  const selectedActivity = days.find(day => day.key === selectedDay);

  async function recordChapter(name: string, index: number) {
    const celebrate = !days[6].entries.length && !progress[name][index];
    if (await toggleChapter(name, index)) setCelebrating(celebrate);
  }

  async function recordChapterRead(name: string, index: number) {
    const celebrate = !days[6].entries.length && !progress[name][index];
    if (await markChapterRead(name, index)) setCelebrating(celebrate);
  }

  async function recordBook(name: string, complete: boolean) {
    const celebrate = complete && !days[6].entries.length && progress[name].some(read => !read);
    if (await markBookComplete(name, complete)) setCelebrating(celebrate);
  }

  function browseBooks() {
    setFilter("all");
    setSearch("");
    booksSection.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      block: "start",
    });
    searchInput.current?.focus({ preventScroll: true });
  }

  function openBookChapters(name: string, nextChapter: number) {
    setExpandedBook(name);
    setFilter("all");
    setSearch("");
    if (focusTimer.current !== null) window.clearTimeout(focusTimer.current);
    const slug = slugifyId(name);
    focusTimer.current = window.setTimeout(() => {
      const target =
        document.getElementById(`chapter-${slug}-${nextChapter}`) ??
        document.getElementById(`book-${slug}`);
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({
        block: "center",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
    }, 240);
  }

  async function toggleBookmark(name: string) {
    if (!readingBooks.includes(name) && readingBooks.length === 3) {
      setPendingBook(name);
      replaceDialog.current?.showModal();
      return;
    }
    if (!(await bookmarkBook(name))) return;
    setAnnouncement(
      readingBooks.includes(name)
        ? `${name} removed from currently reading.`
        : `${name} added to currently reading.`
    );
  }

  if (!isLoaded) {
    return (
      <div className="grid min-h-screen place-items-center bg-stone-100 dark:bg-stone-950">
        <p role="status" className="text-sm text-stone-600 dark:text-stone-400">
          Preparing your reading space…
        </p>
      </div>
    );
  }

  const liveAnnouncement = undoLabel || announcement;

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
      <header className="sticky top-0 z-10 border-b border-stone-200/70 bg-stone-100/90 backdrop-blur-xl dark:border-stone-800/70 dark:bg-stone-950/90">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-4 py-3 sm:px-5">
          <a href="#" className="flex items-center gap-2.5">
            <Image src="/manna-mascot.svg" alt="" width={38} height={38} priority />
            <h1 className="text-lg font-bold tracking-tight">Manna</h1>
          </a>
          <div className="flex shrink-0 items-center gap-1">
            <ReadingHeatmapDialog logs={logs} today={today} streak={streak} />
            <ThemeToggle />
            <SettingsDialog exportReading={exportReading} importReading={importReading} />
          </div>
        </div>
      </header>

      <p className="sr-only" role="status" aria-live="polite">
        {liveAnnouncement}
      </p>

      <main className="mx-auto max-w-2xl space-y-7 px-4 py-6 pb-28 sm:px-5">
        {storageError && (
          <p
            role="alert"
            className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-200"
          >
            {storageError}
          </p>
        )}

        {/* 7-day reading streak */}
        <section aria-label="Reading streak" className={`${surface} px-2 py-3 sm:px-3 sm:py-4`}>
          <div className="grid w-full grid-cols-7 gap-1">
            {days.map(day => {
              const isToday = day.key === today;
              const completed = day.entries.length > 0;
              const selected = selectedDay === day.key;
              const isBeforeStart = !completed && !isToday && (!earliestDay || day.key < earliestDay);

              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => setSelectedDay(selected ? null : day.key)}
                  aria-pressed={selected}
                  aria-current={isToday ? "date" : undefined}
                  aria-label={`${day.date.toLocaleDateString(undefined, {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                  })}: ${completed ? "reading completed" : "no reading recorded"}${isToday ? ", today" : ""}`}
                  className={`group flex min-w-0 flex-col items-center gap-1 rounded-xl px-0.5 py-1.5 text-xs transition-colors ${
                    selected
                      ? "bg-primary-100/80 dark:bg-primary-950/70"
                      : isToday
                        ? "bg-primary-50 hover:bg-primary-100/70 dark:bg-primary-950/35 dark:hover:bg-primary-950/60"
                        : "hover:bg-stone-100 dark:hover:bg-stone-800"
                  }`}
                >
                  <span
                    className={`text-xs ${
                      isToday
                        ? "font-bold text-primary-700 dark:text-primary-300"
                        : "font-medium text-stone-600 dark:text-stone-400"
                    }`}
                  >
                    {day.date.toLocaleDateString("en-US", { weekday: "short" })}
                  </span>
                  <span
                    className={`flex aspect-square w-full items-center justify-center transition-transform duration-200 group-active:scale-95 ${
                      isToday && celebrating ? "mascot-celebrate" : ""
                    }`}
                    onAnimationEnd={() => setCelebrating(false)}
                  >
                    {isBeforeStart ? (
                      <span
                        aria-hidden="true"
                        className="h-7 w-7 rounded-full border border-dashed border-stone-300 bg-stone-100/80 dark:border-stone-700 dark:bg-stone-800/60 sm:h-9 sm:w-9"
                      />
                    ) : (
                      <Image
                        src={
                          completed
                            ? "/manna-mascot.svg"
                            : isToday
                              ? "/manna-mascot-sleepy.svg"
                              : "/manna-mascot-sad.svg"
                        }
                        alt=""
                        width={56}
                        height={56}
                        className="h-full w-full object-contain"
                      />
                    )}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      isToday ? "bg-primary-600 dark:bg-primary-400" : "bg-transparent"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <AnimatePresence initial={false} mode="wait">
            {selectedActivity ? (
              <motion.div
                key={selectedActivity.key}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="mx-1 mt-3 border-t border-stone-200 px-2 pt-3 pb-1 text-sm dark:border-stone-800">
                  <p className="mb-2 font-medium text-stone-900 dark:text-stone-100">
                    {selectedActivity.date.toLocaleDateString(undefined, {
                      weekday: "long",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                  {selectedActivity.entries.length ? (
                    <ul className="flex max-h-36 flex-wrap gap-2 overflow-auto">
                      {[
                        ...new Set(
                          selectedActivity.entries.map(log => `${log.bookName} ${log.chapterIndex + 1}`)
                        ),
                      ].map(label => (
                        <li
                          key={label}
                          className="rounded-lg bg-primary-100 px-2.5 py-1 text-xs font-medium text-primary-900 dark:bg-primary-950/60 dark:text-primary-200"
                        >
                          {label}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-stone-600 dark:text-stone-400">No reading recorded for this day.</p>
                  )}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </section>

        {/* Overall reading progress */}
        <section aria-label="Overall reading progress" className="px-1">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-medium text-stone-700 dark:text-stone-300">
              Overall progress{" "}
              <span className="ml-1 font-normal tabular-nums text-stone-600 dark:text-stone-400">
                · {totalRead}/{totalChapters}
              </span>
            </span>
            <span className="font-semibold tabular-nums text-primary-700 dark:text-primary-300">
              {overallPercent}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Bible chapters read"
            aria-valuenow={totalRead}
            aria-valuemin={0}
            aria-valuemax={totalChapters}
            className="h-2 overflow-hidden rounded-full bg-stone-200/90 dark:bg-stone-800"
          >
            <div
              className="h-full rounded-full bg-primary-600 transition-[width] duration-500 dark:bg-primary-500"
              style={{ width: `${(totalRead / totalChapters) * 100}%` }}
            />
          </div>
          <div className="mt-2 flex justify-between text-xs tabular-nums text-stone-600 dark:text-stone-400">
            {(["Old Testament", "New Testament"] as const).map(testament => {
              const books = bookStats.filter(book => book.testament === testament);
              const pct = Math.round(
                (books.reduce((sum, book) => sum + book.readChapters, 0) /
                  books.reduce((sum, book) => sum + book.chapters, 0)) *
                  100
              );
              return (
                <span key={testament}>
                  {testament} · {pct}%
                </span>
              );
            })}
          </div>
        </section>

        {/* Currently reading */}
        <section aria-labelledby="reading-title">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="reading-title" className="text-base font-semibold">
              Currently reading
            </h2>
            <span className="text-xs tabular-nums text-stone-600 dark:text-stone-400">
              {activeBooks.length}/3 books
            </span>
          </div>

          {activeBooks.length === 0 ? (
            <button
              type="button"
              onClick={browseBooks}
              className="flex min-h-28 w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-stone-300 bg-white/60 p-6 text-center transition-colors hover:border-primary-400 hover:bg-primary-50/70 dark:border-stone-700 dark:bg-stone-900/40 dark:hover:border-primary-700 dark:hover:bg-primary-950/30"
            >
              <PlusIcon aria-hidden="true" className="h-5 w-5 text-primary-700 dark:text-primary-400" />
              <span className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                Choose your first book
              </span>
              <span className="text-xs text-stone-600 dark:text-stone-400">
                Bookmark up to three books to keep them close for 1-tap reading.
              </span>
            </button>
          ) : (
            <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-3">
              {activeBooks.map(book => (
                <article
                  key={book.name}
                  className={`${surface} reveal flex min-w-0 flex-col p-4`}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <BookOpenIcon
                      aria-hidden="true"
                      className="h-5 w-5 shrink-0 text-primary-700 dark:text-primary-400"
                    />
                    <button
                      type="button"
                      onClick={() => void toggleBookmark(book.name)}
                      aria-label={`Remove ${book.name} from currently reading`}
                      className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-primary-700 transition-colors hover:bg-primary-50 dark:text-primary-400 dark:hover:bg-primary-950/60"
                    >
                      <BookmarkSolid aria-hidden="true" className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => openBookChapters(book.name, book.nextChapter)}
                    className="min-w-0 text-left"
                    aria-label={`Open ${book.name} chapters`}
                  >
                    <h3 className="text-base font-semibold leading-snug text-stone-900 hover:text-primary-700 dark:text-stone-100 dark:hover:text-primary-300">
                      {book.name}
                    </h3>
                    <p className="mt-1 text-xs tabular-nums text-stone-600 dark:text-stone-400">
                      {book.readChapters} of {book.chapters} chapters
                    </p>
                    <div className="my-3 h-1.5 overflow-hidden rounded-full bg-stone-200/80 dark:bg-stone-800">
                      <div
                        className="h-full rounded-full bg-primary-600 transition-[width] duration-500 dark:bg-primary-500"
                        style={{ width: `${book.percent}%` }}
                      />
                    </div>
                  </button>

                  {book.isComplete ? (
                    <button
                      type="button"
                      onClick={browseBooks}
                      className="mt-auto min-h-11 rounded-xl bg-stone-100 px-3 py-2 text-xs font-semibold text-stone-800 transition-colors hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
                    >
                      Choose next book
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void recordChapterRead(book.name, book.nextChapter - 1)}
                      aria-label={`Mark ${book.name} chapter ${book.nextChapter} read`}
                      className="mt-auto inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-primary-100 px-3 py-2 text-xs font-semibold text-primary-900 transition-colors hover:bg-primary-200 active:scale-[0.98] dark:bg-primary-950/70 dark:text-primary-200 dark:hover:bg-primary-950"
                    >
                      <CheckIcon aria-hidden="true" className="h-4 w-4 stroke-[2.25]" />
                      <span className="tabular-nums">Read ch. {book.nextChapter}</span>
                    </button>
                  )}
                </article>
              ))}

              {Array.from({ length: 3 - activeBooks.length }, (_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={browseBooks}
                  className="flex min-h-24 min-w-0 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-stone-300 p-4 text-xs font-medium text-stone-600 transition-colors hover:border-primary-400 hover:bg-primary-50/70 dark:border-stone-700 dark:text-stone-400 dark:hover:border-primary-700 dark:hover:bg-primary-950/30"
                >
                  <PlusIcon aria-hidden="true" className="h-5 w-5 shrink-0" />
                  <span>Add a book</span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* All books */}
        <section ref={booksSection} aria-labelledby="books-title" className="scroll-mt-24 space-y-3">
          <div className="flex items-center justify-between">
            <h2 id="books-title" className="text-base font-semibold">
              All books
            </h2>
            <span className="text-xs tabular-nums text-stone-600 dark:text-stone-400">
              {filtered.length} {filtered.length === 1 ? "book" : "books"}
            </span>
          </div>

          <div className="relative">
            <MagnifyingGlassIcon
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500 dark:text-stone-400"
            />
            <input
              ref={searchInput}
              aria-label="Search books"
              type="search"
              placeholder="Find a book…"
              value={search}
              onChange={event => setSearch(event.target.value)}
              className={`min-h-11 w-full ${surface} py-2.5 pl-10 pr-11 text-sm text-stone-900 placeholder:text-stone-500 dark:text-stone-100 dark:placeholder:text-stone-400`}
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  searchInput.current?.focus();
                }}
                aria-label="Clear search"
                className="absolute right-1 top-1/2 flex min-h-10 min-w-10 -translate-y-1/2 items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 hover:text-stone-800 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
              >
                <XMarkIcon aria-hidden="true" className="h-4 w-4" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Filter books"
            className="flex gap-1 rounded-xl bg-stone-200/80 p-1 dark:bg-stone-900"
          >
            {(["all", "Old Testament", "New Testament"] as Filter[]).map(value => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                aria-pressed={filter === value}
                className={`min-h-11 flex-1 rounded-lg px-2 py-2 text-xs font-semibold transition-colors ${
                  filter === value
                    ? "bg-white text-stone-900 shadow-sm dark:bg-stone-800 dark:text-white"
                    : "text-stone-600 hover:bg-white/60 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-white"
                }`}
              >
                {value === "all" ? "All books" : value}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {filtered.map(book => (
              <div key={book.name} id={`book-${slugifyId(book.name)}`} className="scroll-mt-24">
                <BookCard
                  {...book}
                  chapterStates={progress[book.name]}
                  expanded={expandedBook === book.name}
                  onExpand={() => setExpandedBook(expandedBook === book.name ? null : book.name)}
                  onToggleChapter={index => void recordChapter(book.name, index)}
                  onToggleBook={complete => void recordBook(book.name, complete)}
                  onToggleFavorite={() => void toggleBookmark(book.name)}
                />
              </div>
            ))}
            {!filtered.length && (
              <p className="py-12 text-center text-sm text-stone-600 dark:text-stone-400">
                No books match your search.
              </p>
            )}
          </div>
        </section>
      </main>

      {/* Quick-log floating pill button & modal */}
      <QuickLogDialog
        activeBooks={activeBooks}
        progress={progress}
        hasUndoToast={Boolean(undoLabel)}
        onMarkChapterRead={recordChapterRead}
      />

      {/* Accessible Undo toast (8s timeout, pauses on hover/focus, manual dismiss) */}
      {undoLabel && (
        <div
          onMouseEnter={() => setUndoPaused(true)}
          onMouseLeave={() => setUndoPaused(false)}
          onFocus={() => setUndoPaused(true)}
          onBlur={() => setUndoPaused(false)}
          className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-lg items-center justify-between gap-2 rounded-2xl border border-stone-200 bg-white py-1.5 pr-1.5 pl-4 text-sm shadow-lg shadow-stone-900/10 dark:border-stone-700 dark:bg-stone-900"
        >
          <span className="truncate font-medium text-stone-800 dark:text-stone-100">{undoLabel}</span>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => void undoLastReading()}
              className="min-h-11 rounded-xl px-3.5 py-2 text-sm font-semibold text-primary-700 transition-colors hover:bg-primary-50 dark:text-primary-300 dark:hover:bg-primary-950/60"
            >
              Undo
            </button>
            <button
              type="button"
              onClick={dismissUndo}
              aria-label="Dismiss notification"
              className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-800 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
            >
              <XMarkIcon aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Replace book dialog */}
      <dialog
        ref={replaceDialog}
        onClose={() => setPendingBook(null)}
        onClick={event => {
          if (event.target === event.currentTarget) replaceDialog.current?.close();
        }}
        aria-labelledby="replace-title"
        className="w-[calc(100%-2rem)] max-w-sm rounded-3xl border border-stone-200 bg-white p-0 text-stone-900 shadow-xl backdrop:bg-black/50 backdrop:backdrop-blur-sm dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
      >
        <div className="p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 id="replace-title" className="text-base font-semibold">
              Make room for {pendingBook}
            </h2>
            <button
              type="button"
              onClick={() => replaceDialog.current?.close()}
              aria-label="Cancel replacement"
              className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-800 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
            >
              <XMarkIcon aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
            Your three spots are full. Choose a book to replace. Its reading progress stays saved.
          </p>
          <div className="mt-4 space-y-2">
            {readingBooks.map(name => (
              <button
                key={name}
                type="button"
                onClick={async () => {
                  if (pendingBook) {
                    if (!(await bookmarkBook(pendingBook, name))) return;
                    setAnnouncement(`${name} replaced with ${pendingBook}.`);
                  }
                  replaceDialog.current?.close();
                }}
                className="min-h-11 w-full rounded-xl border border-stone-200 px-4 py-3 text-left text-sm font-medium transition-colors hover:bg-primary-50 dark:border-stone-700 dark:hover:bg-primary-950/40"
              >
                Replace {name}
              </button>
            ))}
          </div>
        </div>
      </dialog>
    </div>
  );
}
