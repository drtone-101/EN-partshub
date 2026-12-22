// Storage for the app state: one versioned JSON document in Neon Postgres (table app_state, row id 1),
// plus an append-only op_log. Writes use compare-and-swap on `version`, so two people saving at the
// same moment can't overwrite each other. Set PARTSHUB_MEMORY_DB=1 to run locally without a database.
let sqlFn = null;
function sql() {
  if (!sqlFn) {
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
    const { neon } = require('@neondatabase/serverless');
    sqlFn = neon(process.env.DATABASE_URL);
  }
  return sqlFn;
}

let ready = false;
async function ensureSchema() {
  if (ready) return;
  const q = sql();
  await q`CREATE TABLE IF NOT EXISTS app_state (id int PRIMARY KEY, version int NOT NULL, data jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())`;
  await q`CREATE TABLE IF NOT EXISTS op_log (id bigserial PRIMARY KEY, at timestamptz NOT NULL DEFAULT now(), user_id text, op text NOT NULL, ok boolean NOT NULL, error text, version int)`;
  ready = true;
}

const pg = {
  async get(seed) {
    await ensureSchema();
    const q = sql();
    let rows = await q`SELECT version, data FROM app_state WHERE id = 1`;
    if (!rows.length) {
      await q`INSERT INTO app_state (id, version, data) VALUES (1, 1, ${JSON.stringify(seed())}::jsonb) ON CONFLICT (id) DO NOTHING`;
      rows = await q`SELECT version, data FROM app_state WHERE id = 1`;
    }
    return { version: rows[0].version, data: rows[0].data };
  },
  async cas(version, data) {
    const rows = await sql()`UPDATE app_state SET data = ${JSON.stringify(data)}::jsonb, version = version + 1, updated_at = now() WHERE id = 1 AND version = ${version} RETURNING version`;
    return rows.length ? rows[0].version : null;
  },
  async log(entry) {
    try { await sql()`INSERT INTO op_log (user_id, op, ok, error, version) VALUES (${entry.user_id}, ${entry.op}, ${entry.ok}, ${entry.error || null}, ${entry.version || null})`; } catch (e) { /* logging must not break saving */ }
  }
};

const mem = { state: null, logs: [],
  async get(seed) { if (!this.state) this.state = { version: 1, data: JSON.parse(JSON.stringify(seed())) }; return JSON.parse(JSON.stringify(this.state)); },
  async cas(version, data) { if (this.state.version !== version) return null; this.state = { version: version + 1, data: JSON.parse(JSON.stringify(data)) }; return this.state.version; },
  async log(entry) { this.logs.push(entry); }
};

module.exports = { db: () => (process.env.PARTSHUB_MEMORY_DB === '1' ? mem : pg), mem };
