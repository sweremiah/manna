"use client";

import { useMemo, useRef, useState } from "react";
import { FireIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { buildHeatmapWeeks, type HeatmapCell } from "@/lib/readingActivity";
import type { LogEntry } from "@/lib/readingData";

const LEVEL_CLASSES: Record<HeatmapCell["level"], string> = {
  0: "bg-stone-200/80 dark:bg-stone-800",
  1: "bg-primary-200 dark:bg-primary-950/90",
  2: "bg-primary-400 dark:bg-primary-900",
  3: "bg-primary-600 dark:bg-primary-700",
  4: "bg-primary-700 dark:bg-primary-500",
};

const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

export function ReadingHeatmapDialog({
  logs,
  today,
  streak,
}: {
  logs: LogEntry[];
  today: string;
  streak: number;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selectedKey, setSelectedKey] = useState<string>(today);

  const weeks = useMemo(() => buildHeatmapWeeks(logs, today, 12), [logs, today]);
  const allCells = useMemo(() => weeks.flat(), [weeks]);
  const activeDays = useMemo(
    () => allCells.filter(cell => !cell.isFuture && cell.count > 0).length,
    [allCells]
  );
  const selectedCell = allCells.find(cell => cell.key === selectedKey) ?? allCells.find(cell => cell.isToday);

  const monthLabels = useMemo(() => {
    const months = weeks.map(week => {
      const anchor = week.find(c => !c.isFuture) ?? week[0];
      return anchor.date;
    });
    return months.map((date, idx) => {
      if (idx === 0 || date.getMonth() !== months[idx - 1].getMonth()) {
        return date.toLocaleDateString("en-US", { month: "short" });
      }
      return "";
    });
  }, [weeks]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setSelectedKey(today);
          dialog.current?.showModal();
        }}
        aria-label={`Reading history, ${streak} day streak`}
        title="View 12-week reading history"
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary-100 px-3 py-1.5 text-xs font-semibold tabular-nums text-primary-900 transition-colors hover:bg-primary-200 dark:bg-primary-950/70 dark:text-primary-200 dark:hover:bg-primary-950"
      >
        <FireIcon aria-hidden="true" className="h-4 w-4 text-primary-700 dark:text-primary-400" />
        <span>
          {streak} day{streak === 1 ? "" : "s"}
        </span>
      </button>

      <dialog
        ref={dialog}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        aria-labelledby="heatmap-title"
        className="w-[calc(100%-2rem)] max-w-md rounded-3xl border border-stone-200 bg-white p-0 text-stone-900 shadow-xl backdrop:bg-black/50 backdrop:backdrop-blur-sm dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
      >
        <div className="p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 id="heatmap-title" className="text-base font-semibold">
                Reading history
              </h2>
              <p className="mt-0.5 text-xs tabular-nums text-stone-600 dark:text-stone-400">
                {streak} day streak · {activeDays} active {activeDays === 1 ? "day" : "days"} in the last 12 weeks
              </p>
            </div>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Close reading history"
              className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-800 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
            >
              <XMarkIcon aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-4">
            <div className="mb-1 grid grid-cols-[1.75rem_repeat(12,minmax(0,1fr))] gap-1 text-[10px] font-medium text-stone-500 dark:text-stone-400">
              <span />
              {monthLabels.map((label, idx) => (
                <span key={idx} className="truncate">
                  {label}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-[1.75rem_repeat(12,minmax(0,1fr))] gap-1">
              <div className="grid grid-rows-7 gap-1 text-[10px] text-stone-500 dark:text-stone-400">
                {DAY_LABELS.map((label, idx) => (
                  <span key={idx} className="flex items-center">
                    {label}
                  </span>
                ))}
              </div>

              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="grid grid-rows-7 gap-1">
                  {week.map(cell => {
                    const isSelected = selectedCell?.key === cell.key;
                    if (cell.isFuture) {
                      return (
                        <span
                          key={cell.key}
                          aria-hidden="true"
                          className="aspect-square w-full rounded-[4px] bg-transparent"
                        />
                      );
                    }
                    return (
                      <button
                        key={cell.key}
                        type="button"
                        onClick={() => setSelectedKey(cell.key)}
                        aria-pressed={isSelected}
                        aria-label={`${cell.date.toLocaleDateString(undefined, {
                          month: "long",
                          day: "numeric",
                        })}: ${cell.count} ${cell.count === 1 ? "chapter" : "chapters"} read`}
                        className={`aspect-square w-full rounded-[4px] transition-transform active:scale-90 ${
                          LEVEL_CLASSES[cell.level]
                        } ${
                          isSelected
                            ? "ring-2 ring-stone-900 ring-offset-1 ring-offset-white dark:ring-stone-100 dark:ring-offset-stone-900"
                            : cell.isToday
                              ? "ring-1 ring-primary-700 dark:ring-primary-400"
                              : ""
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center justify-end gap-1.5 text-[11px] text-stone-600 dark:text-stone-400">
              <span>Less</span>
              {([0, 1, 2, 3, 4] as const).map(level => (
                <span
                  key={level}
                  aria-hidden="true"
                  className={`h-3 w-3 rounded-[3px] ${LEVEL_CLASSES[level]}`}
                />
              ))}
              <span>More</span>
            </div>
          </div>

          {selectedCell && (
            <div className="mt-4 rounded-2xl border border-stone-200 bg-stone-50 p-3.5 text-sm dark:border-stone-800 dark:bg-stone-950/60">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-stone-900 dark:text-stone-100">
                  {selectedCell.date.toLocaleDateString(undefined, {
                    weekday: "long",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
                <span className="text-xs font-medium tabular-nums text-stone-600 dark:text-stone-400">
                  {selectedCell.count} {selectedCell.count === 1 ? "chapter" : "chapters"}
                </span>
              </div>
              {selectedCell.chapters.length > 0 ? (
                <ul className="mt-2 flex max-h-28 flex-wrap gap-1.5 overflow-auto">
                  {selectedCell.chapters.map(label => (
                    <li
                      key={label}
                      className="rounded-lg bg-primary-100 px-2 py-1 text-xs font-medium text-primary-900 dark:bg-primary-950/70 dark:text-primary-200"
                    >
                      {label}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1.5 text-xs text-stone-600 dark:text-stone-400">
                  No chapters recorded on this day.
                </p>
              )}
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
