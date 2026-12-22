// Server-side application logic shared by the API routes.
const crypto = require('crypto');
const { loadWAG } = require('./core');
const { db } = require('./db');
const session = require('./session');

// Every store operation the browser may ask the server to run. The server always sets actor_id
// to the signed-in user, so a client can't act as someone else.
const OPS = ['setRolePerms', 'saveRole', 'submitRequest', 'approveRequest', 'rejectRequest', 'cancelRequest', 'stockIn', 'savePart',
  'saveMachineModel', 'saveMachine', 'setPartCompat', 'setPartSubstitutes', 'saveRepair', 'deletePart', 'saveBranch', 'saveUser',
  'submitReturn', 'approveReturn', 'rejectReturn', 'cancelReturn', 'importJSON', 'importPartsCSV'];

function store(data) {
  const W = loadWAG();
  const s = W.createStore({ require_job: true });
  s.replaceDb(data);
  return s;
}

/** Sample data with the sample password replaced (users keep their current password on a reset). */
function seedData(prev) {
  const W = loadWAG();
  const data = W.buildMockDb(new Date());
  const seedPw = process.env.SEED_PASSWORD;
  if (!seedPw || seedPw.length < 8) throw new Error('SEED_PASSWORD must be set (8+ chars)');
  const old = new Map(((prev && prev.users) || []).map(u => [String(u.username).toLowerCase(), u]));
  data.users.forEach(u => {
    const keep = old.get(String(u.username).toLowerCase());
    if (keep && keep.password_hash) { u.password_salt = keep.password_salt; u.password_hash = keep.password_hash; return; }
    u.password_salt = 'srv-' + crypto.randomBytes(12).toString('hex');
    u.password_hash = W.hashPassword(seedPw, u.password_salt);
  });
  return data;
}

/** Users whose imported record has no password keep their current one (or get the seed password if new). */
function keepPasswords(next, prev) {
  const W = loadWAG(); const old = new Map((prev.users || []).map(u => [String(u.username).toLowerCase(), u]));
  (next.users || []).forEach(u => {
    if (u.password_hash) return;
    const o = old.get(String(u.username).toLowerCase());
    if (o && o.password_hash) { u.password_hash = o.password_hash; u.password_salt = o.password_salt; return; }
    u.password_salt = 'srv-' + crypto.randomBytes(12).toString('hex'); u.password_hash = W.hashPassword(process.env.SEED_PASSWORD || crypto.randomBytes(16).toString('hex'), u.password_salt);
  });
}

const COST_FIELDS = { parts: ['unit_cost'], request_items: ['unit_cost_snapshot', 'line_cost'], withdrawal_requests: ['total_cost'], stock_ins: ['unit_cost'], part_returns: ['credit_cost'], repair_logs: ['other_cost'] };

/** What one user may download: never password hashes; no cost figures unless they may see cost. */
function redactFor(data, user, s) {
  const out = JSON.parse(JSON.stringify(data));
  out.users.forEach(u => { u.password_hash = ''; u.password_salt = ''; });
  if (!s.canViewCost(user)) Object.entries(COST_FIELDS).forEach(([c, fs]) => (out[c] || []).forEach(r => fs.forEach(f => { if (f in r) r[f] = null; })));
  return out;
}

async function currentUser(req, state) {
  const uid = session.read(req); if (!uid) return null;
  const u = (state.data.users || []).find(x => x.user_id === uid);
  return u && u.is_active ? u : null;
}

async function loadState() { return db().get(() => seedData(null)); }

function payload(state, user) {
  const s = store(state.data);
  return { app: 'partshub', me: user.user_id, version: state.version, data: redactFor(state.data, user, s) };
}

/** Run one op for the signed-in user with compare-and-swap retries. */
async function runOp(req, opName, args) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const state = await loadState();
    const user = await currentUser(req, state);
    if (!user) return { status: 401, body: { app: 'partshub', ok: false, error: 'unauthorized' } };
    let next, result;
    if (opName === 'reset_mock') {
      if (user.role !== 'EN') return { status: 403, body: Object.assign(payload(state, user), { ok: false, error: 'forbidden' }) };
      next = seedData(state.data); result = { ok: true };
    } else {
      if (!OPS.includes(opName)) return { status: 400, body: { app: 'partshub', ok: false, error: 'unknown_op' } };
      const s = store(state.data);
      result = s[opName](Object.assign({}, args || {}, { actor_id: user.user_id }));
      if (!result || !result.ok) {
        await db().log({ user_id: user.user_id, op: opName, ok: false, error: result && result.error, version: state.version });
        return { status: 200, body: Object.assign(payload(state, user), { ok: false, error: result && result.error, detail: result && result.detail }) };
      }
      next = s.getDb();
      if (opName === 'importJSON') keepPasswords(next, state.data); // exports from the web app carry no password hashes
    }
    const v = await db().cas(state.version, next);
    if (v === null) continue; // someone else saved first: redo on fresh data
    await db().log({ user_id: user.user_id, op: opName, ok: true, version: v });
    const fresh = { version: v, data: next };
    const me = next.users.find(u => u.user_id === user.user_id) || user;
    return { status: 200, body: Object.assign(payload(fresh, me), { ok: true }) };
  }
  return { status: 409, body: { app: 'partshub', ok: false, error: 'busy_try_again' } };
}

function guard(req, res) {
  // Same-origin JSON calls only (CSRF): browsers can't send this header cross-site without CORS approval.
  if (req.method !== 'GET' && req.headers['x-partshub'] !== '1') { res.status(400).json({ app: 'partshub', ok: false, error: 'bad_request' }); return false; }
  res.setHeader('Cache-Control', 'no-store');
  return true;
}
function fail(res, e) { console.error(e); res.status(500).json({ app: 'partshub', ok: false, error: 'server_error' }); }

module.exports = { OPS, store, seedData, redactFor, currentUser, loadState, payload, runOp, guard, fail, session };
