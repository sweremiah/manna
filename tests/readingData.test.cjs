const { test } = require('node:test');
const assert = require('node:assert/strict');
const ts = require('typescript');
const fs = require('node:fs');
function load(file, imports = {}) {
  const result = {};
  const compiled = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  new Function('exports', 'require', compiled)(result, name => imports[name]);
  return result;
}
const bible = load('src/data/bible.ts');
const { STATE_KEY, slugifyId, emptyReadingData, serializeReadingData, validateReadingData, loadReadingData, changeChapters, undoReading } = load('src/lib/readingData.ts', { '../data/bible': bible });

test('slugifyId produces valid space-free HTML ids for multi-word book names', () => {
  assert.equal(slugifyId('1 Corinthians'), '1-corinthians');
  assert.equal(slugifyId('Song of Solomon'), 'song-of-solomon');
});

test('undo a bulk action restores prior chapters and removes only its new activity', () => {
  const initial = changeChapters(emptyReadingData(), 'Genesis', [0], true);
  const next = changeChapters(initial, 'Genesis', [0, 1, 2], true);
  const restored = undoReading(next, { revision: next.revision, previous: initial, label: 'Read' });
  assert.deepEqual(restored.progress, initial.progress);
  assert.deepEqual(restored.logs, initial.logs);
  assert.equal(initial.logs.length, 1);
  assert.equal(next.logs.length, 3);
});
test('undo refuses to overwrite a subsequent edit from another tab', () => {
  const initial = emptyReadingData();
  const first = changeChapters(initial, 'Genesis', [0]);
  const second = changeChapters(first, 'Exodus', [0]);
  assert.throws(() => undoReading(second, { revision: first.revision, previous: initial, label: 'Read' }), /another tab/);
});
test('unmarking preserves genuine historical reading; explicit Undo removes accidental activity', () => {
  const initial = emptyReadingData();
  const first = changeChapters(initial, 'John', [0]);
  const unmarked = changeChapters(first, 'John', [0]);
  assert.equal(unmarked.progress.John[0], false);
  assert.equal(unmarked.logs.length, 1);
  assert.equal(undoReading(first, { revision: first.revision, previous: initial, label: 'Read' }).logs.length, 0);
});
test('backup round trip preserves progress, notes, logs and bookmarks', () => {
  const data = changeChapters(emptyReadingData(), 'John', [2], true);
  data.logs[0].note = 'A note'; data.readingBooks = ['John', 'Psalms'];
  assert.deepEqual(validateReadingData(JSON.parse(JSON.stringify(data))), data);
});
test('serializes progress as compact 1/0 arrays and round-trips cleanly', () => {
  const data = changeChapters(emptyReadingData(), 'John', [0, 2], true);
  const raw = serializeReadingData(data);
  const parsed = JSON.parse(raw);
  assert.equal(parsed.progress.John[0], 1);
  assert.equal(parsed.progress.John[1], 0);
  assert.equal(parsed.progress.John[2], 1);
  assert.equal(raw.includes('true'), false);
  assert.equal(raw.includes('false'), false);
  assert.ok(raw.length < JSON.stringify(data).length);
  assert.deepEqual(validateReadingData(parsed), data);
});
test('reject malformed backup without silently resetting or truncating data', () => {
  for (const mutate of [
    data => { data.version = 2; },
    data => { data.progress.Genesis = [true]; },
    data => { data.progress.Genesis[0] = 2; },
    data => { data.progress.Genesis[0] = '1'; },
    data => { data.readingBooks = ['John', 'John']; },
    data => { data.logs = [{ id: 'a', bookName: 'John', chapterIndex: 99, date: new Date().toISOString() }]; },
  ]) {
    const data = emptyReadingData(); mutate(data); assert.throws(() => validateReadingData(data));
  }
});
test('migrate legacy keys and retain originals; prefer authoritative record', () => {
  const old = new Map([['bible-reading-progress', JSON.stringify({ Genesis: [true] })], ['bible-reading-favorites', JSON.stringify(['John', 'Psalms', 'Romans', 'Genesis'])]]);
  const storage = { getItem: key => old.get(key) ?? null };
  const migrated = loadReadingData(storage);
  assert.equal(migrated.progress.Genesis[0], true);
  assert.deepEqual(migrated.readingBooks, ['John', 'Psalms', 'Romans']);
  assert.equal(JSON.parse(old.get('bible-reading-favorites')).length, 4);
  old.set(STATE_KEY, JSON.stringify(migrated)); old.set('bible-reading-progress', 'invalid');
  assert.deepEqual(loadReadingData(storage), migrated);
});

