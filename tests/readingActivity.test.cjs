const { test } = require('node:test');
const assert = require('node:assert/strict');
const ts = require('typescript');
const fs = require('node:fs');
const source = fs.readFileSync('src/lib/readingActivity.ts', 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const activity = { exports: {} };
new Function('exports', compiled)(activity.exports);
const { localDay, readingStreak, earliestReadingDay, heatmapLevel, buildHeatmapWeeks } = activity.exports;
const date = value => new Date(value + 'T12:00:00');

test('counts calendar days, not entries, across month boundaries', () => {
  assert.equal(readingStreak(['2026-10-31T08:00:00', '2026-10-31T09:00:00', '2026-10-30T08:00:00'], date('2026-11-01')), 2);
});
test('keeps yesterday’s streak until today ends, resets after a missed day', () => {
  assert.equal(readingStreak(['2026-10-30T00:01:00'], new Date('2026-10-31T23:59:00')), 1);
  assert.equal(readingStreak(['2026-10-30T00:01:00'], date('2026-11-01')), 0);
});
test('stops at gaps and ignores invalid and future dates', () => {
  assert.equal(readingStreak(['2026-10-31T08:00:00', '2026-10-29T08:00:00', 'bad', '2026-11-02T08:00:00'], date('2026-10-31')), 1);
  assert.equal(readingStreak([], date('2026-10-31')), 0);
});
test('uses local calendar date at midnight', () => {
  const local = new Date(2026, 9, 31, 0, 15);
  assert.equal(localDay(local), '2026-10-31');
  assert.equal(readingStreak([local.toISOString()], local), 1);
});
test('finds earliest valid reading day or null when empty', () => {
  assert.equal(earliestReadingDay([]), null);
  assert.equal(earliestReadingDay(['bad']), null);
  assert.equal(earliestReadingDay(['2026-11-02T09:00:00', '2026-10-28T08:00:00', 'bad']), '2026-10-28');
});
test('maps chapter counts to 0-4 heatmap intensity levels', () => {
  assert.equal(heatmapLevel(0), 0);
  assert.equal(heatmapLevel(1), 1);
  assert.equal(heatmapLevel(2), 2);
  assert.equal(heatmapLevel(3), 2);
  assert.equal(heatmapLevel(4), 3);
  assert.equal(heatmapLevel(5), 3);
  assert.equal(heatmapLevel(6), 4);
});
test('builds 12 Sun-Sat heatmap weeks with deduplicated chapters and future flags', () => {
  const weeks = buildHeatmapWeeks(
    [
      { bookName: 'John', chapterIndex: 0, date: '2026-12-24T08:00:00' },
      { bookName: 'John', chapterIndex: 0, date: '2026-12-24T09:00:00' },
      { bookName: 'John', chapterIndex: 1, date: '2026-12-24T10:00:00' },
    ],
    '2026-12-24',
    12
  );
  assert.equal(weeks.length, 12);
  assert.ok(weeks.every(w => w.length === 7));
  const cells = weeks.flat();
  const todayCell = cells.find(c => c.key === '2026-12-24');
  assert.ok(todayCell);
  assert.equal(todayCell.isToday, true);
  assert.equal(todayCell.isFuture, false);
  assert.deepEqual(todayCell.chapters, ['John 1', 'John 2']);
  assert.equal(todayCell.level, 2);
  const tomorrowCell = cells.find(c => c.key === '2026-12-25');
  assert.ok(tomorrowCell);
  assert.equal(tomorrowCell.isFuture, true);
});
