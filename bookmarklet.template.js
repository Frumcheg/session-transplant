/**
 * session-transplant — bookmarklet body
 *
 * This file is pulled in by build.js as a STRING CONSTANT and embedded in the
 * generated page. At runtime, the page-side code (app.js) replaces the
 * literal token `__CONFIG__` with a JSON object carrying the user's config,
 * then URL-encodes the whole thing into a `javascript:` bookmark URL.
 *
 * Keep this file:
 *   - Plain ES5-compatible (widest browser support for bookmarklets).
 *   - Self-contained (no external references — it runs in whatever page it's invoked on).
 *   - Free of any `\n` inside template literals (bookmarklet URLs get weird with newlines).
 */
(function () {
  var C = __CONFIG__;
  var store = C.storage === 'session' ? sessionStorage : localStorage;
  var host = location.hostname;

  function collect() {
    if (!C.keys.length) {
      var all = {};
      for (var i = 0; i < store.length; i++) {
        var k = store.key(i);
        all[k] = store.getItem(k);
      }
      return all;
    }
    var out = {};
    C.keys.forEach(function (k) {
      var v = store.getItem(k);
      if (v !== null) out[k] = v;
    });
    return out;
  }

  function copyMode() {
    var payload = collect();
    var json = JSON.stringify(payload);
    var keys = Object.keys(payload);
    if (!keys.length) {
      alert('No matching keys found in ' + C.storage + 'Storage on ' + host);
      return;
    }
    navigator.clipboard.writeText(json).then(
      function () {
        alert('\u2713 Copied ' + keys.length + ' key(s) to clipboard:\n\n' + keys.join('\n'));
      },
      function () {
        prompt('Clipboard blocked. Copy manually:', json);
      }
    );
  }

  function pasteMode() {
    navigator.clipboard.readText().then(
      function (text) {
        var data;
        try {
          data = JSON.parse(text);
        } catch (e) {
          alert('Clipboard does not contain JSON from a copy run.');
          return;
        }
        var entries = Object.entries(data);
        var preview = entries.map(function (entry) {
          var s = String(entry[1]);
          return entry[0] + '=' + s.slice(0, 40) + (s.length > 40 ? '\u2026' : '');
        }).join('\n');
        if (!confirm('Write ' + entries.length + ' key(s) to ' + C.storage + 'Storage:\n\n' + preview + '\n\nProceed and reload?')) return;
        entries.forEach(function (entry) {
          store.setItem(entry[0], entry[1]);
        });
        location.reload();
      },
      function (err) {
        alert('Clipboard read blocked: ' + err + '\n\nYour browser may need permission the first time.');
      }
    );
  }

  if (C.prodHost && host.indexOf(C.prodHost) !== -1) copyMode();
  else if (C.localHost && host.indexOf(C.localHost) !== -1) pasteMode();
  else alert('Host "' + host + '" matches neither prod ("' + C.prodHost + '") nor local ("' + C.localHost + '").');
})();
