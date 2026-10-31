"use client";
// made by Jeremiah Manalang
import Image from "next/image";
import { useRef, useState } from "react";
import { useBibleProgress } from "@/hooks/useBibleProgress";
import { BookCard } from "@/components/BookCard";
import { OfflineStatus } from "@/components/OfflineStatus";
import { ReadingBackup } from "@/components/ReadingBackup";
import { PalettePicker } from "@/components/PalettePicker";
import { localDay } from "@/lib/readingActivity";
import { BookmarkIcon, BookOpenIcon, CheckIcon, FireIcon, MagnifyingGlassIcon, PlusIcon, XMarkIcon } from "@heroicons/react/24/outline";

type Filter = "all" | "Old Testament" | "New Testament";
const surface = "rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900";

export default function Home() {
  const { progress, logs, readingBooks, isLoaded, storageError, today, toggleChapter, markBookComplete,
    bookmarkBook, bookStats, totalRead, totalChapters, overallPercent, streak, undoLabel, undoLastReading, exportReading, importReading } = useBibleProgress();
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
  const activeBooks = readingBooks.flatMap(name => bookStats.filter(book => book.name === name));
  const filtered = bookStats
    .filter(book => (filter === "all" || book.testament === filter) && book.name.toLowerCase().includes(search.toLowerCase()))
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
  async function recordBook(name: string, complete: boolean) {
    const celebrate = complete && !days[6].entries.length && progress[name].some(read => !read);
    if (await markBookComplete(name, complete)) setCelebrating(celebrate);
  }
  function browseBooks() {
    setFilter("all");
    setSearch("");
    booksSection.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
    searchInput.current?.focus({ preventScroll: true });
  }
  async function toggleBookmark(name: string) {
    if (!readingBooks.includes(name) && readingBooks.length === 3) {
      setPendingBook(name);
      replaceDialog.current?.showModal();
      return;
    }
    if (!await bookmarkBook(name)) return;
    setAnnouncement(readingBooks.includes(name) ? `${name} removed from currently reading.` : `${name} added to currently reading.`);
  }
  if (!isLoaded) return <div className="min-h-screen grid place-items-center bg-stone-50 dark:bg-stone-950"><p role="status" className="text-sm text-stone-500">Preparing your reading space…</p></div>;

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
      <header className="sticky top-0 z-10 border-b border-stone-200/80 bg-stone-50/90 backdrop-blur-xl dark:border-stone-800 dark:bg-stone-950/90">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-5 py-4">
          <a href="#" aria-label="Manna home" className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
            <Image src="/manna-mascot.svg" alt="" width={40} height={40} priority />
            Manna
          </a>
          <div className="flex shrink-0 items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-primary-100/70 px-2.5 py-1 text-xs font-semibold text-primary-700 dark:bg-primary-950/60 dark:text-primary-300">
              <FireIcon aria-hidden="true" className="h-3.5 w-3.5" />
              {streak} day{streak === 1 ? "" : "s"}
            </span>
            <PalettePicker />
          </div>
        </div>
      </header>
      <p className="sr-only" role="status">{announcement}</p>
      <main className="mx-auto max-w-2xl space-y-7 px-4 py-6 pb-16 sm:px-5">
        {storageError && <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">{storageError}</p>}
        <section aria-labelledby="activity-title" className={`${surface} streak-card overflow-hidden px-4 py-3 sm:px-5`}>
          <h1 id="activity-title" className="mb-3 text-lg font-semibold tracking-tight">Your daily bread</h1>
          <div className="grid grid-cols-7 gap-1 sm:gap-3">
            {days.map(day => {
              const isToday = day.key === today;
              const completed = day.entries.length > 0;
              const selected = selectedDay === day.key;
              return (
                <button
                  key={day.key}
                  onClick={() => setSelectedDay(selected ? null : day.key)}
                  aria-pressed={selected}
                  aria-current={isToday ? "date" : undefined}
                  aria-label={`${day.date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}: ${completed ? "reading completed" : "no reading recorded"}${isToday ? ", today" : ""}`}
                  className={`day-button group flex min-w-0 flex-col items-center gap-1.5 rounded-xl py-1 text-xs transition-colors ${selected ? "bg-primary-100/60 dark:bg-primary-950/60" : "hover:bg-primary-50 dark:hover:bg-primary-950/30"}`}
                >
                  <span className={`text-[10px] font-medium sm:text-xs ${isToday ? "text-primary-700 dark:text-primary-300" : "text-stone-500 dark:text-stone-400"}`}>{isToday ? "Today" : day.date.toLocaleDateString(undefined, { weekday: "short" })}</span>
                  <span className={`day-circle relative grid aspect-square w-full max-w-11 place-items-center rounded-full border text-sm font-medium transition-[background-color,transform] duration-200 group-active:scale-95 sm:max-w-12 ${isToday ? "ring-1 ring-primary-500 ring-offset-2 ring-offset-white dark:ring-offset-stone-900" : ""} ${isToday ? "border-primary-100 bg-primary-50 text-primary-700 dark:border-primary-900 dark:bg-primary-950/50 dark:text-primary-300" : completed ? "border-primary-700 bg-primary-700 text-white shadow-sm" : "border-stone-200/60 bg-stone-100/80 text-stone-500 dark:border-stone-700/50 dark:bg-stone-800/80 dark:text-stone-400"}`}>
                    {isToday ? <>
                      <span className={`block w-8 max-w-full ${celebrating ? "mascot-celebrate" : ""}`} onAnimationEnd={() => setCelebrating(false)}>
                        <Image src="/manna-mascot.svg" alt="" width={32} height={32} />
                      </span>
                      {completed && <span className="absolute -bottom-0.5 -right-0.5 grid h-4 w-4 place-items-center rounded-full bg-primary-700 text-white ring-2 ring-white dark:ring-stone-900"><CheckIcon aria-hidden="true" className="h-3 w-3 stroke-[2.5]" /></span>}
                    </> : completed ? <CheckIcon aria-hidden="true" className="completion-check h-5 w-5 stroke-[2.5]" /> : day.date.getDate()}
                  </span>
                </button>
              );
            })}
          </div>
          {selectedActivity ? <div className="reveal mt-2 border-t border-stone-100 pt-2 text-sm dark:border-stone-800"><p className="mb-2 font-medium">{selectedActivity.date.toLocaleDateString(undefined, { month: "long", day: "numeric" })}</p>{selectedActivity.entries.length ? <ul className="flex max-h-36 flex-wrap gap-2 overflow-auto">{[...new Set(selectedActivity.entries.map(log => `${log.bookName} ${log.chapterIndex + 1}`))].map(label => <li key={label} className="rounded-lg bg-primary-50 px-2 py-1 text-xs text-primary-700 dark:bg-primary-950/40 dark:text-primary-300">{label}</li>)}</ul> : <p className="text-stone-500 dark:text-stone-400">No reading recorded for this day.</p>}</div> : <p className="mt-2 border-t border-stone-100 pt-2 text-center text-xs leading-normal text-stone-500 dark:border-stone-800 dark:text-stone-400">{days[6].entries.length ? "Today’s bread, received." : "A little nourishment for today."}</p>}
        </section>

        <section aria-label="Overall reading progress" className="px-1">
          <div className="mb-2 flex items-center justify-between text-xs"><span className="font-medium text-stone-600 dark:text-stone-300">Overall progress <span className="ml-1 font-normal text-stone-500">· {totalRead}/{totalChapters}</span></span><span className="font-semibold text-primary-700 dark:text-primary-300">{overallPercent}%</span></div>
          <div role="progressbar" aria-label="Bible chapters read" aria-valuenow={totalRead} aria-valuemin={0} aria-valuemax={totalChapters} className="h-1.5 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800"><div className="h-full rounded-full bg-primary-500 transition-[width] duration-500" style={{ width: `${totalRead / totalChapters * 100}%` }} /></div>
          <div className="mt-2 flex justify-between text-[11px] text-stone-500 dark:text-stone-400">{(["Old Testament", "New Testament"] as const).map(testament => { const books = bookStats.filter(book => book.testament === testament); return <span key={testament}>{testament} · {Math.round(books.reduce((sum, book) => sum + book.readChapters, 0) / books.reduce((sum, book) => sum + book.chapters, 0) * 100)}%</span>; })}</div>
        </section>

        <section aria-labelledby="reading-title">
          <div className="mb-3 flex items-center justify-between"><h2 id="reading-title" className="text-base font-semibold">Currently reading</h2><span className="text-xs text-stone-500 dark:text-stone-400">{activeBooks.length}/3 books</span></div>
          <div className="grid gap-3 sm:grid-cols-3">
            {activeBooks.map(book => <article key={book.name} className={`${surface} reveal flex flex-col p-4`}>
              <div className="mb-3 flex items-center justify-between">
                <BookOpenIcon className="h-5 w-5 text-primary-600 dark:text-primary-400" />
              <button onClick={() => void toggleBookmark(book.name)} aria-label={`Remove ${book.name} from currently reading`} className="shrink-0 rounded-lg p-2 text-primary-700 hover:bg-primary-50 dark:text-primary-300 dark:hover:bg-primary-950"><BookmarkIcon className="h-4 w-4 fill-current" /></button>
              </div>
              <div className="min-w-0">
                <h3 className="truncate font-semibold">{book.name}</h3>
                <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">{book.readChapters} of {book.chapters} chapters</p>
                <div className="my-3 h-1 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800"><div className="h-full bg-primary-500 transition-[width] duration-500" style={{ width: `${book.percent}%` }} /></div>
              </div>
              <button onClick={() => {
                if (book.isComplete) { browseBooks(); return; }
                setExpandedBook(book.name); setFilter("all"); setSearch("");
                // Wait for the chapter grid's opening transition before focusing its target.
                window.setTimeout(() => {
                  const chapter = document.getElementById(`chapter-${book.name}-${book.nextChapter}`);
                  chapter?.focus({ preventScroll: true });
                  chapter?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
                }, 240);
              }} aria-label={book.isComplete ? `Choose a book after ${book.name}` : `Continue ${book.name} chapter ${book.nextChapter}`} className="mt-auto min-h-10 rounded-xl bg-primary-50 px-3 py-2 text-xs font-semibold text-primary-700 hover:bg-primary-100 dark:bg-primary-950/50 dark:text-primary-300 dark:hover:bg-primary-900/50">{book.isComplete ? "Choose next" : `Continue · ${book.nextChapter}`}</button>
            </article>)}
            {Array.from({ length: 3 - activeBooks.length }, (_, index) => <button key={index} onClick={browseBooks} className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-stone-300 p-4 text-xs text-stone-600 transition-colors hover:border-primary-400 hover:bg-primary-50 dark:border-stone-700 dark:text-stone-400 dark:hover:bg-primary-950/30"><PlusIcon className="h-5 w-5" />{activeBooks.length === 0 && index === 0 ? "Choose your first book" : "Add a book"}</button>)}
          </div>
          {activeBooks.length === 0 && <p className="mt-2 text-xs text-stone-500 dark:text-stone-400">Bookmark up to three books to keep them close.</p>}
        </section>

        <section ref={booksSection} aria-labelledby="books-title" className="scroll-mt-24 space-y-3">
          <div className="flex items-center justify-between"><h2 id="books-title" className="text-base font-semibold">All books</h2><span className="text-xs text-stone-500 dark:text-stone-400">{filtered.length} books</span></div>
          <div className="relative"><MagnifyingGlassIcon className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-stone-400" /><input ref={searchInput} aria-label="Search books" type="search" placeholder="Find a book…" value={search} onChange={event => setSearch(event.target.value)} className={`w-full ${surface} py-3 pl-10 pr-4 text-sm placeholder:text-stone-400`} /></div>
          <div className="flex gap-1 rounded-xl bg-stone-200/50 p-1 dark:bg-stone-900" aria-label="Filter books">{(["all", "Old Testament", "New Testament"] as Filter[]).map(value => <button key={value} onClick={() => setFilter(value)} aria-pressed={filter === value} className={`flex-1 rounded-lg px-2 py-2.5 text-xs font-medium transition-colors ${filter === value ? "bg-white text-stone-900 shadow-sm dark:bg-stone-800 dark:text-white" : "text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-white"}`}>{value === "all" ? "All books" : value}</button>)}</div>
          <div className="space-y-2">{filtered.map(book => <div key={book.name} id={`book-${book.name}`} className="scroll-mt-24"><BookCard {...book} chapterStates={progress[book.name]} expanded={expandedBook === book.name} onExpand={() => setExpandedBook(expandedBook === book.name ? null : book.name)} onToggleChapter={index => recordChapter(book.name, index)} onToggleBook={complete => recordBook(book.name, complete)} onToggleFavorite={() => toggleBookmark(book.name)} /></div>)}{!filtered.length && <p className="py-12 text-center text-sm text-stone-500">No books match your search.</p>}</div>
        </section>
        <OfflineStatus />
        <ReadingBackup exportReading={exportReading} importReading={importReading} />
      </main>
      {undoLabel && <div className="fixed inset-x-4 bottom-4 z-20 mx-auto flex max-w-lg items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm shadow-lg dark:border-stone-700 dark:bg-stone-900"><span role="status">{undoLabel}</span><button onClick={() => void undoLastReading()} className="rounded-lg px-3 py-2 font-semibold text-primary-700 dark:text-primary-300">Undo</button></div>}
      <dialog ref={replaceDialog} onClose={() => setPendingBook(null)} onClick={event => { if (event.target === event.currentTarget) replaceDialog.current?.close(); }} aria-labelledby="replace-title" className="w-[calc(100%-2rem)] max-w-sm rounded-3xl border border-stone-200 bg-white p-5 text-stone-900 shadow-xl backdrop:bg-black/50 backdrop:backdrop-blur-sm dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100">
        <div className="flex items-center justify-between"><h2 id="replace-title" className="font-semibold">Make room for {pendingBook}</h2><button autoFocus onClick={() => replaceDialog.current?.close()} aria-label="Cancel replacement" className="rounded-lg p-2"><XMarkIcon className="h-5 w-5" /></button></div>
        <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">Your three spots are full. Choose a book to replace. Its reading progress stays saved.</p>
        <div className="mt-4 space-y-2">{readingBooks.map(name => <button key={name} onClick={async () => { if (pendingBook) { if (!await bookmarkBook(pendingBook, name)) return; setAnnouncement(`${name} replaced with ${pendingBook}.`); } replaceDialog.current?.close(); }} className="w-full rounded-xl border border-stone-200 px-4 py-3 text-left text-sm transition-colors hover:bg-primary-50 dark:border-stone-700 dark:hover:bg-primary-950/40">Replace {name}</button>)}</div>
      </dialog>
    </div>
  );
}
