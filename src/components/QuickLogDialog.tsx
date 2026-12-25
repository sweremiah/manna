"use client";

import { useRef, useState } from "react";
import { CheckIcon, PlusIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { BIBLE_BOOKS } from "@/data/bible";
import type { ReadingProgress } from "@/lib/readingData";

interface ActiveBookSummary {
  name: string;
  chapters: number;
  readChapters: number;
  nextChapter: number;
  isComplete: boolean;
}

export function QuickLogDialog({
  activeBooks,
  progress,
  hasUndoToast,
  onMarkChapterRead,
}: {
  activeBooks: ActiveBookSummary[];
  progress: ReadingProgress;
  hasUndoToast: boolean;
  onMarkChapterRead: (bookName: string, chapterIndex: number) => Promise<void>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selectedBook, setSelectedBook] = useState<string>(BIBLE_BOOKS[0].name);
  const [selectedChapter, setSelectedChapter] = useState<number>(0);

  const bookMeta = BIBLE_BOOKS.find(b => b.name === selectedBook) ?? BIBLE_BOOKS[0];
  const bookStates = progress[bookMeta.name] ?? [];
  const isSelectedRead = bookStates[selectedChapter] === true;
  const quickTargets = activeBooks.filter(b => !b.isComplete);

  function openDialog() {
    const defaultBook = quickTargets[0]?.name ?? activeBooks[0]?.name ?? BIBLE_BOOKS[0].name;
    const states = progress[defaultBook] ?? [];
    const firstUnread = states.findIndex(read => !read);
    setSelectedBook(defaultBook);
    setSelectedChapter(firstUnread >= 0 ? firstUnread : 0);
    dialog.current?.showModal();
  }

  function handleBookChange(name: string) {
    setSelectedBook(name);
    const states = progress[name] ?? [];
    const firstUnread = states.findIndex(read => !read);
    setSelectedChapter(firstUnread >= 0 ? firstUnread : 0);
  }

  async function submitSelected() {
    await onMarkChapterRead(bookMeta.name, selectedChapter);
    dialog.current?.close();
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        aria-label="Log a chapter read"
        className={`fixed right-4 z-20 inline-flex min-h-12 items-center gap-1.5 rounded-full bg-primary-700 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-stone-900/20 transition-all hover:bg-primary-900 active:scale-95 dark:bg-primary-600 dark:hover:bg-primary-500 sm:right-6 ${
          hasUndoToast ? "bottom-20" : "bottom-[max(1rem,env(safe-area-inset-bottom))]"
        }`}
      >
        <PlusIcon aria-hidden="true" className="h-5 w-5 stroke-[2.25]" />
        <span>Log</span>
      </button>

      <dialog
        ref={dialog}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        aria-labelledby="quick-log-title"
        className="w-[calc(100%-2rem)] max-w-sm rounded-3xl border border-stone-200 bg-white p-0 text-stone-900 shadow-xl backdrop:bg-black/50 backdrop:backdrop-blur-sm dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
      >
        <div className="p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 id="quick-log-title" className="text-base font-semibold">
              Log a chapter
            </h2>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Close log chapter dialog"
              className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-800 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
            >
              <XMarkIcon aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>

          {quickTargets.length > 0 && (
            <div className="mb-5 space-y-2">
              <p className="text-xs font-medium text-stone-600 dark:text-stone-400">Up next</p>
              <div className="space-y-1.5">
                {quickTargets.map(book => (
                  <button
                    key={book.name}
                    type="button"
                    onClick={async () => {
                      await onMarkChapterRead(book.name, book.nextChapter - 1);
                      dialog.current?.close();
                    }}
                    className="flex min-h-11 w-full items-center justify-between rounded-xl border border-primary-200 bg-primary-50 px-3.5 py-2.5 text-left text-sm font-semibold text-primary-900 transition-colors hover:bg-primary-100 dark:border-primary-900 dark:bg-primary-950/50 dark:text-primary-200 dark:hover:bg-primary-950"
                  >
                    <span>
                      {book.name} <span className="tabular-nums">{book.nextChapter}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-primary-700 dark:text-primary-300">
                      <CheckIcon aria-hidden="true" className="h-4 w-4" />
                      Mark read
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3 border-t border-stone-200 pt-4 dark:border-stone-800">
            <p className="text-xs font-medium text-stone-600 dark:text-stone-400">
              {quickTargets.length > 0 ? "Or pick any chapter" : "Choose a book and chapter"}
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label htmlFor="quick-log-book" className="mb-1 block text-xs text-stone-600 dark:text-stone-400">
                  Book
                </label>
                <select
                  id="quick-log-book"
                  value={selectedBook}
                  onChange={event => handleBookChange(event.target.value)}
                  className="min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
                >
                  {BIBLE_BOOKS.map(book => (
                    <option key={book.name} value={book.name}>
                      {book.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="quick-log-chapter" className="mb-1 block text-xs text-stone-600 dark:text-stone-400">
                  Chapter
                </label>
                <select
                  id="quick-log-chapter"
                  value={selectedChapter}
                  onChange={event => setSelectedChapter(Number(event.target.value))}
                  className="min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm tabular-nums text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
                >
                  {Array.from({ length: bookMeta.chapters }, (_, i) => (
                    <option key={i} value={i}>
                      Chapter {i + 1}
                      {bookStates[i] ? " (read)" : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              disabled={isSelectedRead}
              onClick={() => void submitSelected()}
              className="min-h-11 w-full rounded-xl bg-primary-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSelectedRead
                ? `${bookMeta.name} ${selectedChapter + 1} is already read`
                : `Mark ${bookMeta.name} ${selectedChapter + 1} read`}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
