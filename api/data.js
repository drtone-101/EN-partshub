// GET → the signed-in user's view of the data (no password hashes; cost removed when not allowed).
const app = require('../lib/app');

module.exports = async (req, res) => {
  if (!app.guard(req, res)) return;
  try {
    const state = await app.loadState();
    const user = await app.currentUser(req, state);
    if (!user) return res.status(401).json({ app: 'partshub', ok: false, error: 'unauthorized' });
    return res.status(200).json(Object.assign(app.payload(state, user), { ok: true }));
  } catch (e) { app.fail(res, e); }
};
