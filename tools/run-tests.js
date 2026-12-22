// Runs the in-file test suite (P0 acceptance criteria + business rules) under Node.
// Usage: node tools/run-tests.js index.html
const fs = require('fs'), vm = require('vm');
const html = fs.readFileSync(process.argv[2] || 'public/index.html', 'utf8');
const ctx = { console, TextEncoder, TextDecoder }; vm.createContext(ctx);
for (const id of ['i18n', 'core', 'tests']) {
  const m = html.match(new RegExp('<script id="' + id + '">([\\s\\S]*?)</script>'));
  if (!m) { console.error('missing script block: ' + id); process.exit(2); }
  vm.runInContext(m[1], ctx, { filename: id + '.js' });
}
const res = ctx.WAG.runTests();
for (const r of res) console.log((r.ok ? 'PASS ' : 'FAIL ') + r.name + (r.ok ? '' : '\n     ' + r.error));
const failed = res.filter(r => !r.ok).length;
console.log(`\n${res.length - failed}/${res.length} passed`);
process.exit(failed ? 1 : 0);
