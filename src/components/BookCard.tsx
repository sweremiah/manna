"use client";

import { CheckIcon, BookmarkIcon } from "@heroicons/react/24/solid";
import { BookmarkIcon as BookmarkOutline } from "@heroicons/react/24/outline";

interface BookCardProps {
  expanded: boolean;
  onExpand: () => void;
  name: string;
  chapters: number;
  readChapters: number;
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
  percent,
  isComplete,
  isFavorite,
  chapterStates,
  onToggleChapter,
  onToggleBook,
  onToggleFavorite,
}: BookCardProps) {


  const cardSurfaceClass = isComplete
    ? "border-primary-400 bg-primary-50 dark:bg-primary-950/30 dark:border-primary-600"
    : isFavorite
      ? "border-primary-200 bg-primary-50 shadow-sm shadow-primary-100/40 dark:border-primary-300/50 dark:bg-primary-50/10"
      : "border-stone-200 bg-white dark:bg-stone-900 dark:border-stone-700";

  return (
    <div
      className={`rounded-2xl border transition-all duration-200 ${cardSurfaceClass}`}
    >
      {/* Header */}
      <div className="flex items-center gap-1 pr-3">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          className={`p-3 transition-colors ${
            isFavorite
              ? "text-primary-500 hover:text-primary-600"
              : "text-stone-300 hover:text-stone-400 dark:text-stone-600 dark:hover:text-stone-500"
          }`}
          aria-label={isFavorite ? `Remove ${name} from currently reading` : `Bookmark ${name}`}
          aria-pressed={isFavorite}
          title={isFavorite ? "Remove bookmark" : "Bookmark book"}
        >
          {isFavorite ? (
            <BookmarkIcon className="w-5 h-5" />
          ) : (
            <BookmarkOutline className="w-5 h-5" />
          )}
        </button>

        <button
          onClick={onExpand}
          className="flex-1 flex items-center gap-3 py-4 text-left min-w-0"
          aria-expanded={expanded}
        >
          {/* Mini progress bar */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1.5">
              <span
                className={`font-semibold text-sm truncate ${
                  isFavorite
                    ? "text-primary-600 dark:text-primary-400"
                    : "text-stone-800 dark:text-stone-100"
                }`}
              >
                {name}
              </span>
              <span className="text-xs text-stone-500 dark:text-stone-400 ml-2 shrink-0">
                {readChapters}/{chapters}
              </span>
            </div>
            <div
              className={`h-1.5 rounded-full overflow-hidden ${
                isFavorite ? "bg-primary-100 dark:bg-stone-700" : "bg-stone-100 dark:bg-stone-700"
              }`}
            >
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isComplete ? "bg-primary-500" : "bg-primary-400"
                }`}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>

          {isComplete && (
            <div className="shrink-0 w-6 h-6 rounded-full bg-primary-500 flex items-center justify-center">
              <CheckIcon className="w-3.5 h-3.5 text-white" />
            </div>
          )}

          <svg
            className={`shrink-0 w-4 h-4 text-stone-400 transition-transform duration-200 ${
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
      <div className={`chapter-collapse ${expanded ? "is-expanded" : ""}`} inert={!expanded} aria-hidden={!expanded}>
        <div className="min-h-0 overflow-hidden"><div className="px-4 pb-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-stone-500 dark:text-stone-400 uppercase tracking-wide">
              Chapters
            </span>
            <button
              onClick={() => onToggleBook(!isComplete)}
              className={`text-xs px-3 py-1 rounded-full font-medium transition-colors ${
                isComplete
                  ? "bg-stone-100 text-stone-600 dark:bg-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-600"
                  : "bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300 hover:bg-primary-200 dark:hover:bg-primary-900/60"
              }`}
            >
              {isComplete ? "Mark unread" : "Mark all read"}
            </button>
          </div>
          <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5">
            {chapterStates.map((read, i) => (
              <button
                key={i}
                id={`chapter-${name}-${i + 1}`}
                onClick={() => onToggleChapter(i)}
                title={`Chapter ${i + 1}`}
                aria-label={`${name} chapter ${i + 1}`}
                aria-pressed={read}
                className={`aspect-square rounded-lg text-xs font-medium transition-all duration-150 active:scale-90 ${
                  read
                    ? "bg-primary-700 text-white hover:bg-primary-900"
                    : "bg-stone-100 text-stone-500 ring-1 ring-inset ring-black dark:ring-0 dark:bg-stone-700 dark:text-stone-400 hover:bg-primary-100 dark:hover:bg-primary-900/30"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div></div>
      </div>
    </div>
  );
}
