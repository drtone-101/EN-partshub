// API tests without a database or network: in-memory state, mocked req/res.
// Usage: node tools/api-test.js
process.env.PARTSHUB_MEMORY_DB = '1';
process.env.SESSION_SECRET = 'test-secret-0123456789-abcdefghijklmnop';
process.env.SEED_PASSWORD = 'seed-Pass-42';
process.env.PARTSHUB_INSECURE_COOKIE = '1';
const assert = require('assert');
const routes = { session: require('../api/session'), data: require('../api/data'), op: require('../api/op') };
const { mem } = require('../lib/db');

function call(route, method, body, cookie, noHeader) {
  return new Promise((resolve, reject) => {
    const req = { method, body, headers: Object.assign({}, cookie ? { cookie } : {}, noHeader ? {} : { 'x-partshub': '1' }) };
    const res = { code: 200, hdr: {}, setHeader(k, v) { this.hdr[k.toLowerCase()] = v; }, status(c) { this.code = c; return this; },
      json(j) { resolve({ status: this.code, j, cookie: (this.hdr['set-cookie'] || '').split(';')[0] }); return this; } };
    Promise.resolve(routes[route](req, res)).catch(reject);
  });
}
const results = [];
async function test(name, fn) { try { await fn(); results.push([true, name]); } catch (e) { results.push([false, name, e.message]); } }

(async () => {
  let en, tech;
  await test('no session → 401', async () => { const r = await call('data', 'GET'); assert.strictEqual(r.status, 401); });
  await test('sample password 1234 no longer works; seed password does', async () => {
    assert.strictEqual((await call('session', 'POST', { username: 'anucha', password: '1234' })).status, 401);
    const r = await call('session', 'POST', { username: 'anucha', password: 'seed-Pass-42' });
    assert.strictEqual(r.status, 200); assert.ok(r.cookie.startsWith('ph_session=')); en = r.cookie;
    tech = (await call('session', 'POST', { username: 'somchai', password: 'seed-Pass-42' })).cookie;
  });
  await test('downloaded data never holds password hashes', async () => {
    const r = await call('data', 'GET', null, en); assert.ok(r.j.data.users.every(u => u.password_hash === '' && u.password_salt === ''));
  });
  await test('technician without cost permission gets no cost figures', async () => {
    const r = await call('data', 'GET', null, tech);
    assert.ok(r.j.data.parts.every(p => p.unit_cost === null)); assert.ok(r.j.data.request_items.every(i => i.line_cost === null));
    const e = await call('data', 'GET', null, en); assert.ok(e.j.data.parts.some(p => typeof p.unit_cost === 'number'));
  });
  await test('tampered cookie is rejected', async () => { const bad = en.slice(0, -3) + 'AAA'; assert.strictEqual((await call('data', 'GET', null, bad)).status, 401); });
  await test('missing CSRF header / unknown op are refused', async () => {
    assert.strictEqual((await call('op', 'POST', { op: 'stockIn', args: {} }, en, true)).status, 400);
    assert.strictEqual((await call('op', 'POST', { op: 'replaceDb', args: {} }, en)).status, 400);
  });
  await test('technician cannot approve (server-side role check)', async () => {
    const d = (await call('data', 'GET', null, en)).j.data; const pend = d.withdrawal_requests.find(r => r.status === 'PENDING');
    const r = await call('op', 'POST', { op: 'approveRequest', args: { request_id: pend.request_id } }, tech); assert.strictEqual(r.j.ok, false); assert.strictEqual(r.j.error, 'forbidden');
  });
  await test('actor_id from the client is ignored: request is filed as the signed-in technician', async () => {
    const W = require('../lib/core').loadWAG(); const s = W.createStore(); s.replaceDb(mem.state.data);
    const job = s.openJobs()[0]; const enId = mem.state.data.users.find(u => u.username === 'anucha').user_id;
    const r = await call('op', 'POST', { op: 'submitRequest', args: { actor_id: enId, ticket_no: job.ticket_no, items: [{ part_id: 'P0001', qty_requested: 1 }] } }, tech);
    assert.strictEqual(r.j.ok, true, JSON.stringify(r.j.error)); const last = r.j.data.withdrawal_requests.slice(-1)[0];
    assert.strictEqual(last.requested_by, mem.state.data.users.find(u => u.username === 'somchai').user_id); assert.strictEqual(last.branch_id, job.branch_id);
  });
  await test('EN opens cost to technicians → technician now receives cost', async () => {
    const r = await call('op', 'POST', { op: 'setRolePerms', args: { perms: { TECH: { view_cost: true } } } }, en); assert.strictEqual(r.j.ok, true);
    const t = await call('data', 'GET', null, tech); assert.ok(t.j.data.parts.some(p => typeof p.unit_cost === 'number'));
  });
  await test('stale write is detected (compare-and-swap)', async () => { const v = mem.state.version; assert.strictEqual(await mem.cas(v - 1, mem.state.data), null); });
  await test('reset to sample data: EN only, passwords kept', async () => {
    assert.strictEqual((await call('op', 'POST', { op: 'reset_mock' }, tech)).status, 403);
    assert.strictEqual((await call('op', 'POST', { op: 'reset_mock' }, en)).j.ok, true);
    assert.strictEqual((await call('session', 'POST', { username: 'napa', password: 'seed-Pass-42' })).status, 200);
  });
  await test('importing a web export (no password hashes) keeps everyone able to sign in', async () => {
    const d = (await call('data', 'GET', null, en)).j.data; const text = JSON.stringify({ app: 'wag-parts-inventory', schema_version: d.schema_version, exported_at: new Date().toISOString(), data: d });
    const r = await call('op', 'POST', { op: 'importJSON', args: { text } }, en); assert.strictEqual(r.j.ok, true, JSON.stringify(r.j.error) + JSON.stringify(r.j.detail));
    assert.strictEqual((await call('session', 'POST', { username: 'somchai', password: 'seed-Pass-42' })).status, 200);
  });
  await test('sign out clears the cookie', async () => { const r = await call('session', 'DELETE', null, en); assert.strictEqual(r.status, 200); assert.strictEqual(r.cookie, 'ph_session='); });
  results.forEach(([ok, n, e]) => console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '\n     ' + e)));
  const f = results.filter(r => !r[0]).length; console.log(`\n${results.length - f}/${results.length} API tests passed`); process.exit(f ? 1 : 0);
})();
