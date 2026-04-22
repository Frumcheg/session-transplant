/**
 * app.js — page-side generator logic
 *
 * Wires up the config form, rebuilds the bookmarklet URL on every input change,
 * and renders a preview of the generated source.
 *
 * Depends on:
 *   - BOOKMARKLET_TEMPLATE  — const string, injected above this block by build.js
 */
(function () {
  const $ = function (id) { return document.getElementById(id); };
  const fields = ['prodHost', 'localHost', 'storage', 'keys'].map($);
  const link = $('bmLink');
  const sourceView = $('sourceView');
  const updated = $('updated');

  /**
   * Produce the final bookmarklet source by substituting the runtime config
   * into the template (read from a string constant injected at build time).
   */
  function buildSource(cfg) {
    return BOOKMARKLET_TEMPLATE.split('__CONFIG__').join(JSON.stringify(cfg));
  }

  /** Lightweight syntax coloring for the <pre> preview. */
  function prettyPrint(src) {
    return src
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/(\/\/[^\n]*)/g, '<span class="cm">$1</span>')
      .replace(/\b(function|var|if|else|return|try|catch|for|new|this)\b/g, '<span class="kw">$1</span>')
      .replace(/('[^']*'|"[^"]*")/g, '<span class="str">$1</span>');
  }

  function regenerate() {
    const cfg = {
      prodHost:  $('prodHost').value.trim(),
      localHost: $('localHost').value.trim(),
      storage:   $('storage').value,
      keys:      $('keys').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean),
    };
    const src = buildSource(cfg);
    link.href = 'javascript:' + encodeURIComponent(src);
    sourceView.innerHTML = prettyPrint(src);
    updated.textContent = 'UPDATED — ' + new Date().toLocaleTimeString();
  }

  fields.forEach(function (f) { f.addEventListener('input', regenerate); });
  fields.forEach(function (f) { f.addEventListener('change', regenerate); });
  regenerate();
})();
