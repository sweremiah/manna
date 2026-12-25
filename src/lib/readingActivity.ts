export function localDay(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function readingStreak(timestamps: string[], now = new Date()): number {
  const days = new Set(
    timestamps
      .filter(value => !Number.isNaN(new Date(value).getTime()))
      .map(value => localDay(new Date(value)))
  );
  const cursor = new Date(now);
  cursor.setHours(12, 0, 0, 0);
  if (!days.has(localDay(cursor))) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while (days.has(localDay(cursor))) {
    count++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

export function earliestReadingDay(timestamps: string[]): string | null {
  let earliest: string | null = null;
  for (const value of timestamps) {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) continue;
    const key = localDay(parsed);
    if (earliest === null || key < earliest) earliest = key;
  }
  return earliest;
}

export interface HeatmapCell {
  key: string;
  date: Date;
  count: number;
  chapters: string[];
  level: 0 | 1 | 2 | 3 | 4;
  isToday: boolean;
  isFuture: boolean;
}

export function heatmapLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 5) return 3;
  return 4;
}

export function buildHeatmapWeeks(
  logs: Array<{ bookName: string; chapterIndex: number; date: string }>,
  todayKey: string,
  weeks = 12
): HeatmapCell[][] {
  const byDay = new Map<string, string[]>();
  for (const log of logs) {
    const parsed = new Date(log.date);
    if (Number.isNaN(parsed.getTime())) continue;
    const key = localDay(parsed);
    const label = `${log.bookName} ${log.chapterIndex + 1}`;
    const list = byDay.get(key);
    if (list) {
      if (!list.includes(label)) list.push(label);
    } else {
      byDay.set(key, [label]);
    }
  }

  const todayDate = new Date(todayKey + "T12:00:00");
  // End on Saturday of the current week so columns stay aligned Sun–Sat.
  const endOfWeek = new Date(todayDate);
  endOfWeek.setDate(endOfWeek.getDate() + (6 - endOfWeek.getDay()));

  const totalDays = weeks * 7;
  const startDate = new Date(endOfWeek);
  startDate.setDate(startDate.getDate() - (totalDays - 1));

  const grid: HeatmapCell[][] = [];
  for (let w = 0; w < weeks; w++) {
    const column: HeatmapCell[] = [];
    for (let d = 0; d < 7; d++) {
      const cellDate = new Date(startDate);
      cellDate.setDate(startDate.getDate() + w * 7 + d);
      const key = localDay(cellDate);
      const chapters = byDay.get(key) ?? [];
      column.push({
        key,
        date: cellDate,
        count: chapters.length,
        chapters,
        level: heatmapLevel(chapters.length),
        isToday: key === todayKey,
        isFuture: key > todayKey,
      });
    }
    grid.push(column);
  }
  return grid;
}
