"use client";

import { useRef } from "react";
import { Cog6ToothIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { ReadingBackup } from "@/components/ReadingBackup";
import type { ReadingData } from "@/lib/readingData";

export function SettingsDialog({
  exportReading,
  importReading,
}: {
  exportReading: () => string;
  importReading: (data: ReadingData) => Promise<boolean>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-label="Settings"
        title="Settings"
        className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-stone-600 transition-colors hover:bg-stone-200/70 hover:text-stone-900 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-stone-100"
      >
        <Cog6ToothIcon aria-hidden="true" className="h-5 w-5" />
      </button>

      <dialog
        ref={dialog}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        aria-labelledby="settings-title"
        className="w-[calc(100%-2rem)] max-w-md rounded-3xl border border-stone-200 bg-white p-0 text-stone-900 shadow-xl backdrop:bg-black/50 backdrop:backdrop-blur-sm dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
      >
        <div className="p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 id="settings-title" className="text-base font-semibold">
              Settings
            </h2>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Close settings"
              className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-800 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
            >
              <XMarkIcon aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>

          <ReadingBackup exportReading={exportReading} importReading={importReading} />
        </div>
      </dialog>
    </>
  );
}
