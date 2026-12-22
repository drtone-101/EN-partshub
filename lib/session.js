// Signed session cookie (HMAC-SHA256 with SESSION_SECRET). Holds only the user id and expiry.
const crypto = require('crypto');
const COOKIE = 'ph_session';
const TTL_SEC = 12 * 3600;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error('SESSION_SECRET must be set (32+ chars)');
  return s;
}
const b64 = buf => Buffer.from(buf).toString('base64url');
const sign = body => crypto.createHmac('sha256', secret()).update(body).digest('base64url');

function issue(res, userId) {
  const body = b64(JSON.stringify({ uid: userId, exp: Math.floor(Date.now() / 1000) + TTL_SEC }));
  const secure = process.env.PARTSHUB_INSECURE_COOKIE === '1' ? '' : ' Secure;';
  res.setHeader('Set-Cookie', `${COOKIE}=${body}.${sign(body)}; Path=/; HttpOnly;${secure} SameSite=Lax; Max-Age=${TTL_SEC}`);
}
function clear(res) {
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
}
function read(req) {
  const raw = String(req.headers.cookie || '').split(/;\s*/).find(c => c.startsWith(COOKIE + '='));
  if (!raw) return null;
  const [body, mac] = raw.slice(COOKIE.length + 1).split('.');
  if (!body || !mac) return null;
  const want = sign(body);
  if (want.length !== mac.length || !crypto.timingSafeEqual(Buffer.from(want), Buffer.from(mac))) return null;
  try { const p = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')); return p.exp > Date.now() / 1000 ? p.uid : null; } catch (e) { return null; }
}

module.exports = { issue, clear, read };
