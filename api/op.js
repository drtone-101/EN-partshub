// POST {op, args} → run one store operation as the signed-in user; returns the updated data.
const app = require('../lib/app');

module.exports = async (req, res) => {
  if (!app.guard(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ app: 'partshub', ok: false, error: 'method' });
  try {
    const b = req.body || {};
    const r = await app.runOp(req, String(b.op || ''), b.args);
    return res.status(r.status).json(r.body);
  } catch (e) { app.fail(res, e); }
};
