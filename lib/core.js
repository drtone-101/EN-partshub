// Loads the app's DOM-free core (the `i18n` + `core` script blocks of public/index.html) into Node,
// so the server runs exactly the same business rules and validation as the browser.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const nodeCrypto = require('crypto');

let cached = null;
function loadWAG() {
  if (cached) return cached;
  const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  const ctx = { console, crypto: nodeCrypto.webcrypto, TextEncoder, TextDecoder, setTimeout, clearTimeout };
  vm.createContext(ctx);
  for (const id of ['i18n', 'core']) {
    const m = html.match(new RegExp('<script id="' + id + '">([\\s\\S]*?)</script>'));
    if (!m) throw new Error('missing script block: ' + id);
    vm.runInContext(m[1], ctx, { filename: id + '.js' });
  }
  cached = ctx.WAG;
  return cached;
}

module.exports = { loadWAG };
