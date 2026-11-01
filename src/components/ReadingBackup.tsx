"use client";

import { useRef, useState } from "react";
import { validateReadingData, type ReadingData } from "@/lib/readingData";

export function ReadingBackup({ exportReading, importReading }: {
  exportReading: () => string;
  importReading: (data: ReadingData) => Promise<boolean>;
}) {
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState<ReadingData | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  function download() {
    try {
      const url = URL.createObjectURL(new Blob([exportReading()], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `manna-backup-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage("Backup downloaded. Keep it somewhere safe.");
    } catch { setMessage("Could not export saved reading. Please check browser storage and try again."); }
  }

  async function readBackup(file?: File) {
    if (!file) return;
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error("Choose a Manna backup smaller than 5 MB.");
      setPending(validateReadingData(JSON.parse(await file.text())));
      dialog.current?.showModal();
      setMessage("");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not read this backup."); }
    finally { if (input.current) input.current.value = ""; }
  }

  return (
    <section aria-label="Reading backup" className="border-t border-stone-200 pt-4 text-xs text-stone-500 dark:border-stone-800 dark:text-stone-400">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span>Saved on this device</span>
        <div className="flex gap-1">
          <button onClick={download} className="rounded-lg px-3 py-2 font-medium hover:bg-stone-100 dark:hover:bg-stone-800">Export backup</button>
          <button onClick={() => input.current?.click()} className="rounded-lg px-3 py-2 font-medium hover:bg-stone-100 dark:hover:bg-stone-800">Import backup</button>
        </div>
      </div>
      <input ref={input} type="file" accept=".json,application/json" aria-label="Choose Manna backup" className="hidden" onChange={event => void readBackup(event.target.files?.[0])} />
      <p role="status" className="mt-1">{message || "Export a backup before switching devices or clearing browser data."}</p>
      <dialog ref={dialog} onCancel={() => setPending(null)} aria-labelledby="backup-title" className="w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-stone-200 bg-white p-5 text-stone-900 shadow-xl backdrop:bg-black/50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100">
        <h2 id="backup-title" className="text-base font-semibold">Restore this backup?</h2>
        <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">This replaces your saved chapters, reading history, and bookmarks on this device. Export your current reading first if you want to keep it.</p>
        {pending && <p className="mt-3 text-sm">{Object.values(pending.progress).flat().filter(Boolean).length} chapters read · {pending.readingBooks.length} bookmarks</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button autoFocus disabled={busy} onClick={() => { setPending(null); dialog.current?.close(); }} className="rounded-lg px-3 py-2 text-sm">Cancel</button>
          <button disabled={busy || !pending} onClick={async () => {
            if (!pending) return;
            setBusy(true);
            const saved = await importReading(pending);
            setBusy(false);
            setMessage(saved ? "Backup restored." : "Backup could not be saved. Your existing reading is unchanged.");
            setPending(null);
            dialog.current?.close();
          }} className="rounded-lg bg-primary-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Restoring…" : "Replace and restore"}</button>
        </div>
      </dialog>
    </section>
  );
}
