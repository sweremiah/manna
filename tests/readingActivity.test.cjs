const { test } = require('node:test');
const assert = require('node:assert/strict');
const ts = require('typescript');
const fs = require('node:fs');
const source = fs.readFileSync('src/lib/readingActivity.ts', 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const activity = { exports: {} };
new Function('exports', compiled)(activity.exports);
const { localDay, readingStreak } = activity.exports;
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
