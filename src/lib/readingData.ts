import { BIBLE_BOOKS } from "../data/bible";

export type ReadingProgress = Record<string, boolean[]>;
export type CompactReadingProgress = Record<string, (0 | 1)[]>;
export interface LogEntry { id: string; bookName: string; chapterIndex: number; date: string; note?: string; }
export interface ReadingData { version: 1; revision: string; progress: ReadingProgress; logs: LogEntry[]; readingBooks: string[]; }
export interface CompactReadingData { version: 1; revision: string; progress: CompactReadingProgress; logs: LogEntry[]; readingBooks: string[]; }
export const STATE_KEY = "manna-reading-state-v1";

export function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function slugifyId(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function emptyReadingData(): ReadingData {
  return { version: 1, revision: "initial", progress: Object.fromEntries(BIBLE_BOOKS.map(book => [book.name, Array(book.chapters).fill(false)])), logs: [], readingBooks: [] };
}

export function toCompactReadingData(data: ReadingData): CompactReadingData {
  return {
    ...data,
    progress: Object.fromEntries(
      BIBLE_BOOKS.map(book => [
        book.name,
        data.progress[book.name].map(read => (read ? 1 : 0)),
      ])
    ),
  };
}

export function serializeReadingData(
  data: ReadingData,
  extra?: Record<string, unknown>,
  pretty = false
): string {
  const payload = extra ? { ...toCompactReadingData(data), ...extra } : toCompactReadingData(data);
  return pretty ? JSON.stringify(payload, null, 2) : JSON.stringify(payload);
}

function isChapterFlag(value: unknown): value is boolean | 0 | 1 {
  return typeof value === "boolean" || value === 0 || value === 1;
}

export function validateReadingData(value: unknown): ReadingData {
  if (!value || typeof value !== "object") throw new Error("This is not a Manna backup.");
  const data = value as {
    version?: unknown;
    revision?: unknown;
    progress?: Record<string, unknown>;
    logs?: unknown;
    readingBooks?: unknown;
  };
  if (
    data.version !== 1 ||
    typeof data.revision !== "string" ||
    !data.progress ||
    typeof data.progress !== "object" ||
    !Array.isArray(data.logs) ||
    !Array.isArray(data.readingBooks)
  ) {
    throw new Error("This backup has an unsupported format.");
  }
  const result = emptyReadingData();
  result.revision = data.revision;
  for (const book of BIBLE_BOOKS) {
    const chapters = data.progress[book.name];
    if (!Array.isArray(chapters) || chapters.length !== book.chapters || chapters.some(read => !isChapterFlag(read))) {
      throw new Error(`Invalid chapter data for ${book.name}.`);
    }
    result.progress[book.name] = chapters.map(read => read === true || read === 1);
  }
  const ids = new Set<string>();
  result.logs = data.logs.map((log: LogEntry) => {
    const book = log && BIBLE_BOOKS.find(book => book.name === log.bookName);
    if (!book || typeof log.id !== "string" || !log.id || ids.has(log.id) || !Number.isInteger(log.chapterIndex) || log.chapterIndex < 0 || log.chapterIndex >= book.chapters || typeof log.date !== "string" || Number.isNaN(Date.parse(log.date)) || (log.note !== undefined && typeof log.note !== "string")) throw new Error("The backup contains invalid reading history.");
    ids.add(log.id);
    return { id: log.id, bookName: log.bookName, chapterIndex: log.chapterIndex, date: log.date, ...(log.note === undefined ? {} : { note: log.note }) };
  });
  if (
    data.readingBooks.length > 3 ||
    new Set(data.readingBooks).size !== data.readingBooks.length ||
    data.readingBooks.some((name: unknown) => typeof name !== "string" || !BIBLE_BOOKS.some(book => book.name === name))
  ) {
    throw new Error("The backup contains invalid bookmarks.");
  }
  result.readingBooks = [...(data.readingBooks as string[])];
  return result;
}

export function loadReadingData(storage: Pick<Storage, "getItem">): ReadingData {
  const saved = storage.getItem(STATE_KEY);
  if (saved !== null) return validateReadingData(JSON.parse(saved));
  // Read legacy keys without modifying them; the first successful edit saves the new format.
  const data = emptyReadingData();
  const oldProgress = JSON.parse(storage.getItem("bible-reading-progress") || "null");
  if (oldProgress && typeof oldProgress === "object") {
    for (const book of BIBLE_BOOKS) {
      if (Array.isArray(oldProgress[book.name])) {
        data.progress[book.name] = data.progress[book.name].map(
          (_, index) => oldProgress[book.name][index] === true || oldProgress[book.name][index] === 1
        );
      }
    }
  }
  data.logs = JSON.parse(storage.getItem("bible-reading-logs") || "[]");
  const names = JSON.parse(storage.getItem("manna-currently-reading") ?? storage.getItem("bible-reading-favorites") ?? "[]");
  if (!Array.isArray(names)) throw new Error("Saved bookmarks could not be read.");
  data.readingBooks = [...new Set(names.filter((name: unknown): name is string => typeof name === "string" && BIBLE_BOOKS.some(book => book.name === name)))].slice(0, 3);
  return validateReadingData(data);
}

export interface ReadingUndo { revision: string; previous: ReadingData; label: string; }

export function changeChapters(data: ReadingData, bookName: string, indices: number[], complete?: boolean): ReadingData {
  if (!data.progress[bookName]) throw new Error("Unknown book.");
  const next = { ...data, revision: makeId(), progress: { ...data.progress, [bookName]: [...data.progress[bookName]] }, logs: [...data.logs] };
  for (const index of indices) {
    if (!Number.isInteger(index) || index < 0 || index >= next.progress[bookName].length) throw new Error("Unknown chapter.");
    const read = complete ?? !data.progress[bookName][index];
    if (next.progress[bookName][index] === read) continue;
    next.progress[bookName][index] = read;
    if (read) next.logs.unshift({ id: makeId(), bookName, chapterIndex: index, date: new Date().toISOString() });
  }
  return next;
}

export function undoReading(data: ReadingData, undo: ReadingUndo): ReadingData {
  if (data.revision !== undo.revision) throw new Error("Your reading changed in another tab. Undo is no longer available.");
  return { ...undo.previous, revision: makeId() };
}
