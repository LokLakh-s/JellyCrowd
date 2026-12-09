'use strict';

// Scope of the rules header.js injects to strip Jellyfin 12's app bar. On a library page the client
// renders two toolbars in that app bar: the header row, then the library toolbar (play all, shuffle,
// filters, sort, layout, pagination), whose buttons also sit in a direct-child MUI stack. A hiding rule
// written against any `.MuiToolbar-root .MuiStack-root` wiped out that whole second toolbar (issue #29).

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const source = fs.readFileSync(path.join(
  __dirname,
  '..',
  '..',
  'Jellyfin.Plugin.JellyCrowd',
  'Web',
  'header.js'), 'utf8');

// Every selector header.js hides something in a MUI stack with, as written in its CSS strings.
const stackHideSelectors = [...source.matchAll(/'(?:\\n)?([^'{\n]*\.MuiStack-root[^'{\n]*)\{display:none !important;\}'/g)]
  .map(m => m[1]);

// The app bar of jellyfin-web 12.1 to 12.4 on a library page (AppLayout, AppToolbar, LibraryToolbar).
function libraryPage() {
  const dom = new JSDOM(`<!DOCTYPE html><body>
    <header class="MuiAppBar-root">
      <div class="MuiToolbar-root">
        <div class="MuiStack-root">
          <a id="server"><img src="assets/img/icon-transparent.png">Server</a>
          <a id="nativeNav">Movies</a>
        </div>
        <div class="MuiBox-root"><button id="search"></button></div>
      </div>
      <div class="MuiToolbar-root">
        <div id="viewMenu"></div>
        <div class="MuiBox-root"><div id="count"></div></div>
        <div class="MuiStack-root">
          <div id="playGroup" class="MuiBox-root"><div class="MuiButtonGroup-root"></div></div>
          <div id="filterGroup" class="MuiButtonGroup-root"></div>
          <nav id="pagination"></nav>
        </div>
      </div>
    </header>
    <div class="MuiAppBar-root"><div class="MuiToolbar-root"><img id="logo-holder"></div></div>
  </body>`);
  return dom.window.document;
}

function hidden(doc, id) {
  const el = doc.getElementById(id);
  return stackHideSelectors.some(selector => el.matches(selector));
}

test('header.js still hides the native shortcuts of the header row', () => {
  assert.ok(stackHideSelectors.length >= 2, 'expected the nav rule and the branding rule: ' + stackHideSelectors.length);
  const doc = libraryPage();
  assert.ok(hidden(doc, 'nativeNav'), 'native library shortcut shown in the header');
});

test('no stack rule of header.js reaches the library toolbar (issue #29)', () => {
  const doc = libraryPage();
  for (const id of ['playGroup', 'filterGroup', 'pagination']) {
    assert.ok(!hidden(doc, id), id + ' hidden on the library toolbar');
  }
});

test('every MUI toolbar rule of header.js targets the header row only', () => {
  // A toolbar rule without the scope would also land on the library toolbar (layout, overflow).
  const rules = [...source.matchAll(/'(?:\\n)?([^'{\n]*\.MuiToolbar-root[^'{\n]*)\{/g)].map(m => m[1]);
  for (const rule of rules) {
    for (const part of rule.split(',')) {
      if (!part.includes('.MuiToolbar-root')) { continue; }
      // The header buttons matched by aria-controls exist only in the header row.
      if (part.includes('[aria-controls=')) { continue; }
      assert.ok(part.includes('.MuiAppBar-root > .MuiToolbar-root:first-child'), 'unscoped toolbar rule: ' + part.trim());
    }
  }
});
