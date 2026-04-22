#!/usr/bin/env node
/**
 * build.js — assemble src/* into dist/index.html
 *
 * Zero dependencies. Pure Node stdlib. No transforms, no minification.
 *
 *   node build.js            # one-shot build
 *   node build.js --watch    # rebuild on any src/ change
 *
 * Slot protocol:
 *   template.html contains {{STYLES}}, {{BOOKMARKLET_TEMPLATE}}, {{APP_JS}}.
 *   Each slot is replaced by the corresponding source, in order of appearance.
 *   If any slot is missing from the template, the build fails loudly.
 */

const fs   = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
const SRC  = path.join(ROOT, 'src');
const OUT  = path.join(ROOT, 'dist');

function read(name) {
  return fs.readFileSync(path.join(SRC, name), 'utf8');
}

/** Replace every occurrence of `{{NAME}}` with `value`. Fails if the slot is absent. */
function fillSlot(haystack, name, value) {
  const slot = '{{' + name + '}}';
  if (!haystack.includes(slot)) {
    throw new Error('Missing slot in template: ' + slot);
  }
  return haystack.split(slot).join(value);
}

function build() {
  const t0 = Date.now();

  const template  = read('template.html');
  const styles    = read('styles.css');
  const bmSource  = read('bookmarklet.template.js');
  const appSource = read('app.js');

  // The bookmarklet template is embedded as a JS string CONSTANT — the page-side
  // code reads it and does a runtime replace of __CONFIG__. JSON.stringify handles
  // all escaping (quotes, backslashes, newlines, unicode) safely in one shot.
  const bookmarkletAsConst =
    'const BOOKMARKLET_TEMPLATE = ' + JSON.stringify(bmSource) + ';';

  let html = template;
  html = fillSlot(html, 'STYLES', styles);
  html = fillSlot(html, 'BOOKMARKLET_TEMPLATE', bookmarkletAsConst);
  html = fillSlot(html, 'APP_JS', appSource);

  fs.mkdirSync(OUT, { recursive: true });
  const outPath = path.join(OUT, 'index.html');
  fs.writeFileSync(outPath, html);

  const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
  const ms = Date.now() - t0;
  console.log('\u2713 built ' + path.relative(ROOT, outPath) + '  ' + kb + ' KB  (' + ms + 'ms)');
}

function watch() {
  build();
  console.log('\u2026 watching ' + path.relative(ROOT, SRC) + '/');
  let timer = null;
  fs.watch(SRC, { recursive: true }, function (_event, file) {
    if (!file) return;
    // Debounce — editors often fire two events per save
    clearTimeout(timer);
    timer = setTimeout(function () {
      console.log('  \u2192 ' + file + ' changed');
      try { build(); }
      catch (err) { console.error('  \u2717 ' + err.message); }
    }, 50);
  });
}

try {
  if (process.argv.includes('--watch')) watch();
  else build();
} catch (err) {
  console.error('\u2717 build failed: ' + err.message);
  process.exit(1);
}
