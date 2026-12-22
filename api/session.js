// POST {username, password} → sign in (sets cookie). DELETE → sign out.
const app = require('../lib/app');

module.exports = async (req, res) => {
  if (!app.guard(req, res)) return;
  try {
    if (req.method === 'DELETE') { app.session.clear(res); return res.status(200).json({ app: 'partshub', ok: true }); }
    if (req.method !== 'POST') return res.status(405).json({ app: 'partshub', ok: false, error: 'method' });
    const b = req.body || {};
    const state = await app.loadState();
    const r = app.store(state.data).login({ username: String(b.username || ''), password: String(b.password || '') });
    if (!r.ok) { await new Promise(ok => setTimeout(ok, 600)); return res.status(401).json({ app: 'partshub', ok: false, error: 'bad_login' }); }
    app.session.issue(res, r.user.user_id);
    return res.status(200).json(Object.assign(app.payload(state, r.user), { ok: true }));
  } catch (e) { app.fail(res, e); }
};
