"use client";

import { useEffect, useState } from "react";
import { CheckIcon, BookmarkIcon } from "@heroicons/react/24/solid";
import { BookmarkIcon as BookmarkOutline } from "@heroicons/react/24/outline";
import { slugifyId } from "@/lib/readingData";

interface BookCardProps {
  expanded: boolean;
  onExpand: () => void;
  name: string;
  chapters: number;
  readChapters: number;
  nextChapter: number;
  percent: number;
  isComplete: boolean;
  isFavorite: boolean;
  chapterStates: boolean[];
  onToggleChapter: (index: number) => void;
  onToggleBook: (complete: boolean) => void;
  onToggleFavorite: () => void;
}

export function BookCard({
  expanded,
  onExpand,
  name,
  chapters,
  readChapters,
  nextChapter,
  percent,
  isComplete,
  isFavorite,
  chapterStates,
  onToggleChapter,
  onToggleBook,
  onToggleFavorite,
}: BookCardProps) {
  const [confirmBulk, setConfirmBulk] = useState(false);
  const slug = slugifyId(name);
  const panelId = `chapters-panel-${slug}`;

  useEffect(() => {
    if (!confirmBulk) return;
    const timer = window.setTimeout(() => setConfirmBulk(false), 5000);
    return () => window.clearTimeout(timer);
  }, [confirmBulk]);

  const cardSurfaceClass = isComplete
    ? "border-primary-300 bg-primary-50/80 dark:border-primary-700/70 dark:bg-primary-950/30"
    : isFavorite
      ? "border-primary-200 bg-primary-50/50 dark:border-primary-800/70 dark:bg-primary-950/20"
      : "border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900";

  return (
    <div className={`rounded-2xl border transition-colors duration-200 ${cardSurfaceClass}`}>
      {/* Header */}
      <div className="flex items-center gap-1 pr-3">
        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          className={`flex min-h-11 min-w-11 items-center justify-center rounded-xl transition-colors ${
            isFavorite
              ? "text-primary-700 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300"
              : "text-stone-400 hover:text-stone-600 dark:text-stone-400 dark:hover:text-stone-200"
          }`}
          aria-label={isFavorite ? `Remove ${name} from currently reading` : `Bookmark ${name}`}
          aria-pressed={isFavorite}
          title={isFavorite ? "Remove bookmark" : "Bookmark book"}
        >
          {isFavorite ? (
            <BookmarkIcon aria-hidden="true" className="h-5 w-5" />
          ) : (
            <BookmarkOutline aria-hidden="true" className="h-5 w-5" />
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            if (expanded) setConfirmBulk(false);
            onExpand();
          }}
          className="flex min-h-11 min-w-0 flex-1 items-center gap-3 py-3.5 text-left"
          aria-expanded={expanded}
          aria-controls={panelId}
        >
          {/* Mini progress bar */}
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span
                className={`truncate text-sm font-semibold ${
                  isFavorite
                    ? "text-primary-700 dark:text-primary-300"
                    : "text-stone-900 dark:text-stone-100"
                }`}
              >
                {name}
              </span>
              <span className="shrink-0 text-xs tabular-nums text-stone-600 dark:text-stone-400">
                {readChapters}/{chapters}
              </span>
            </div>
            <div
              className={`h-1.5 overflow-hidden rounded-full ${
                isFavorite ? "bg-primary-100 dark:bg-stone-800" : "bg-stone-200/80 dark:bg-stone-800"
              }`}
            >
              <div
                className={`h-full rounded-full transition-[width] duration-500 ${
                  isComplete ? "bg-primary-700 dark:bg-primary-500" : "bg-primary-500"
                }`}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>

          {isComplete && (
            <div
              aria-hidden="true"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-700 dark:bg-primary-600"
            >
              <CheckIcon aria-hidden="true" className="h-3.5 w-3.5 text-white" />
            </div>
          )}

          <svg
            aria-hidden="true"
            className={`h-4 w-4 shrink-0 text-stone-500 transition-transform duration-200 dark:text-stone-400 ${
              expanded ? "rotate-180" : ""
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* Expanded chapter grid */}
      <div
        id={panelId}
        className={`chapter-collapse ${expanded ? "is-expanded" : ""}`}
        inert={!expanded}
        aria-hidden={!expanded}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="px-4 pb-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium uppercase tracking-wide text-stone-600 dark:text-stone-400">
                Chapters
              </span>

              {confirmBulk ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setConfirmBulk(false)}
                    className="min-h-11 rounded-xl px-3 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmBulk(false);
                      onToggleBook(!isComplete);
                    }}
                    className="min-h-11 rounded-xl bg-primary-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-900"
                  >
                    {isComplete ? "Confirm unread" : "Confirm all read"}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmBulk(true)}
                  className={`min-h-11 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isComplete
                      ? "bg-stone-200/80 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700"
                      : "bg-primary-100 text-primary-900 hover:bg-primary-200 dark:bg-primary-950/60 dark:text-primary-200 dark:hover:bg-primary-950"
                  }`}
                >
                  {isComplete ? "Mark unread" : "Mark all read"}
                </button>
              )}
            </div>

            <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
              {chapterStates.map((read, i) => {
                const isNext = !isComplete && i + 1 === nextChapter;
                return (
                  <button
                    key={i}
                    type="button"
                    id={`chapter-${slug}-${i + 1}`}
                    onClick={() => onToggleChapter(i)}
                    title={`Chapter ${i + 1}${isNext ? " (next up)" : ""}`}
                    aria-label={`${name} chapter ${i + 1}${isNext ? ", next up" : ""}`}
                    aria-pressed={read}
                    className={`aspect-square min-h-11 rounded-lg text-xs font-semibold tabular-nums transition-all duration-150 active:scale-90 ${
                      read
                        ? "bg-primary-700 text-white hover:bg-primary-900 dark:bg-primary-600 dark:hover:bg-primary-500"
                        : isNext
                          ? "border-2 border-primary-600 bg-primary-50 text-primary-900 hover:bg-primary-100 dark:border-primary-400 dark:bg-primary-950/50 dark:text-primary-200"
                          : "border border-stone-200 bg-stone-50 text-stone-700 hover:border-primary-300 hover:bg-primary-50 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300 dark:hover:border-primary-700 dark:hover:bg-primary-950/40"
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
