const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

const compiled = ts.transpileModule(fs.readFileSync('src/theme/appearance.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const appearance = { exports: {} };
new Function('exports', compiled)(appearance.exports);
const { appearanceInitScript } = appearance.exports;

function initialize(saved, systemDark, storageBlocked = false) {
  const root = {
    dataset: { palette: 'ocean' },
    classList: { toggle(name, enabled) { root.dark = enabled; } },
  };
  vm.runInNewContext(appearanceInitScript, {
    document: { documentElement: root },
    window: { matchMedia: () => ({ matches: systemDark }) },
    localStorage: { getItem() {
      if (storageBlocked) throw new Error('Storage blocked');
      return saved;
    } },
  });
  return root;
}

test('saved light and dark override the system without changing the palette', () => {
  for (const systemDark of [true, false]) {
    for (const saved of ['light', 'dark']) {
      const root = initialize(saved, systemDark);
      assert.equal(root.dark, saved === 'dark');
      assert.equal(root.dataset.appearance, saved);
      assert.equal(root.dataset.palette, 'ocean');
    }
  }
});

test('system, missing, and invalid preferences follow the device', () => {
  for (const saved of ['system', null, 'invalid']) {
    for (const systemDark of [true, false]) {
      const root = initialize(saved, systemDark);
      assert.equal(root.dark, systemDark);
      assert.equal(root.dataset.appearance, 'system');
    }
  }
});

test('blocked storage still initializes the system theme', () => {
  assert.equal(initialize(null, true, true).dark, true);
  assert.equal(initialize(null, false, true).dark, false);
});
