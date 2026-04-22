# session-transplant

A browser bookmarklet generator for syncing `localStorage` / `sessionStorage`
between a production and a local tab. Edit config on the page, drag the
resulting bookmark to your bookmarks bar, click it on each tab.

Live build lives in `dist/index.html` — a single self-contained file.

---

## Source layout

```
src/
├── template.html            Page chrome with {{STYLES}}, {{BOOKMARKLET_TEMPLATE}}, {{APP_JS}} slots
├── styles.css               All page CSS
├── app.js                   Page-side logic: reads config, rebuilds bookmarklet URL on input
└── bookmarklet.template.js  Bookmarklet body, with `__CONFIG__` placeholder substituted at runtime
build.js                     Assembles src/* -> dist/index.html. Zero dependencies.
```

Each source file is edited independently in your editor with normal syntax
highlighting and linting. The build step is pure string substitution.

## Build

```sh
node build.js            # one-shot build
node build.js --watch    # rebuild on any src/ change
```

Or via npm scripts if you prefer:

```sh
npm run build
npm run dev              # = build --watch
npm run serve            # serve dist/ on a local port (uses npx, no install)
```

## How assembly works

The build script reads four files and fills three slots in `template.html`:

| Slot | Filled with |
|---|---|
| `{{STYLES}}` | Contents of `src/styles.css` verbatim |
| `{{BOOKMARKLET_TEMPLATE}}` | `const BOOKMARKLET_TEMPLATE = <JSON-stringified src/bookmarklet.template.js>;` |
| `{{APP_JS}}` | Contents of `src/app.js` verbatim |

The bookmarklet template gets special treatment because `app.js` needs it as
a string constant at runtime. `JSON.stringify()` handles all escaping (quotes,
newlines, unicode) safely in one call — no manual escape plumbing.

At page runtime, `app.js` does `BOOKMARKLET_TEMPLATE.split('__CONFIG__').join(JSON.stringify(cfg))`
to produce the final per-user bookmarklet body, then URL-encodes it as the
`<a href="javascript:…">` target.

## Why no bundler

This project deliberately follows the "no-build" spirit — the thing that ends
up in the browser is hand-written HTML/CSS/JS. The build step exists only to
glue four authored files into one deployable file; it does not transpile,
minify, polyfill, or bundle. The whole build script is ~60 lines of Node
stdlib and runs in under 5 ms.

If this project ever grows to need real tooling (source maps, TS, multiple
pages, etc.), the natural next step is a thin `esbuild` config — but that's
not earned today.

## Output

`dist/index.html` is a single, self-contained file:
- No external assets except Google Fonts (CDN-loaded).
- No runtime JS dependencies.
- Safe to open from the filesystem (`file://`) for quick preview.
- Deploys to GitHub Pages, any static host, or S3 with no additional config.
