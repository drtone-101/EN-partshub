// Local dev server: serves public/ and the /api routes with an in-memory database (no Neon needed).
// Usage: SEED_PASSWORD=... node tools/dev-server.js [port]
process.env.PARTSHUB_MEMORY_DB = process.env.PARTSHUB_MEMORY_DB || '1';
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'dev-only-secret-dev-only-secret-dev-only';
process.env.SEED_PASSWORD = process.env.SEED_PASSWORD || 'dev-password';
process.env.PARTSHUB_INSECURE_COOKIE = '1';
const http = require('http'), fs = require('fs'), path = require('path');
const routes = { '/api/session': require('../api/session'), '/api/data': require('../api/data'), '/api/op': require('../api/op') };
const port = Number(process.argv[2] || 3000);
http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  const route = routes[url];
  if (route) {
    let raw = ''; req.on('data', c => { raw += c; }); req.on('end', () => {
      try { req.body = raw ? JSON.parse(raw) : {}; } catch (e) { req.body = {}; }
      res.status = c => { res.statusCode = c; return res; };
      res.json = j => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(j)); return res; };
      route(req, res);
    });
    return;
  }
  const f = path.join(__dirname, '..', 'public', url === '/' ? 'index.html' : url);
  if (!f.startsWith(path.join(__dirname, '..', 'public')) || !fs.existsSync(f)) { res.statusCode = 404; return res.end('not found'); }
  res.setHeader('Content-Type', f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream'); fs.createReadStream(f).pipe(res);
}).listen(port, () => console.log('PartsHub dev server on http://localhost:' + port));
