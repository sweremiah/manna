"use client";

import { useState } from "react";
import { CheckIcon, StarIcon } from "@heroicons/react/24/solid";
import { StarIcon as StarOutline } from "@heroicons/react/24/outline";

interface BookCardProps {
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
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={`rounded-2xl border transition-all duration-200 ${
        isComplete
          ? "border-amber-400 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-600"
          : "border-stone-200 bg-white dark:bg-stone-900 dark:border-stone-700"
      }`}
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
              ? "text-amber-500 hover:text-amber-600"
              : "text-stone-300 hover:text-stone-400 dark:text-stone-600 dark:hover:text-stone-500"
          }`}
          title={isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          {isFavorite ? (
            <StarIcon className="w-5 h-5" />
          ) : (
            <StarOutline className="w-5 h-5" />
          )}
        </button>

        <button
          onClick={() => setExpanded((v) => !v)}
          className="flex-1 flex items-center gap-3 py-4 text-left min-w-0"
          aria-expanded={expanded}
        >
          {/* Mini progress bar */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-semibold text-sm text-stone-800 dark:text-stone-100 truncate">
                {name}
              </span>
              <span className="text-xs text-stone-500 dark:text-stone-400 ml-2 shrink-0">
                {readChapters}/{chapters}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-stone-100 dark:bg-stone-700 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isComplete ? "bg-amber-500" : "bg-amber-400"
                }`}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>

          {isComplete && (
            <div className="shrink-0 w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center">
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
      {expanded && (
        <div className="px-4 pb-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-stone-500 dark:text-stone-400 uppercase tracking-wide">
              Chapters
            </span>
            <button
              onClick={() => onToggleBook(!isComplete)}
              className={`text-xs px-3 py-1 rounded-full font-medium transition-colors ${
                isComplete
                  ? "bg-stone-100 text-stone-600 dark:bg-stone-700 dark:text-stone-300 hover:bg-stone-200"
                  : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 hover:bg-amber-200"
              }`}
            >
              {isComplete ? "Mark unread" : "Mark all read"}
            </button>
          </div>
          <div className="grid grid-cols-8 sm:grid-cols-10 gap-1.5">
            {chapterStates.map((read, i) => (
              <button
                key={i}
                onClick={() => onToggleChapter(i)}
                title={`Chapter ${i + 1}`}
                className={`aspect-square rounded-lg text-xs font-medium transition-all duration-150 active:scale-90 ${
                  read
                    ? "bg-amber-500 text-white hover:bg-amber-600"
                    : "bg-stone-100 text-stone-500 dark:bg-stone-700 dark:text-stone-400 hover:bg-amber-100 dark:hover:bg-amber-900/30"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
