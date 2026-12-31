// Signed session cookie: "<steam64>.<expires>.<hmac>". No passwords are stored anywhere.
const crypto = require('crypto');

const NAME = 'bsess';
const DAYS = 30;

function secret() {
  // Set SESSION_SECRET in Vercel so sign-ins survive a database move (the DATABASE_URL fallback changes with it).
  const s = process.env.SESSION_SECRET || process.env.DATABASE_URL || '';
  if (!s) throw new Error('No session secret');
  return crypto.createHash('sha256').update('burnas-session:' + s).digest();
}

const sign = (v) => crypto.createHmac('sha256', secret()).update(v).digest('base64url');

function readCookie(req, name) {
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return null;
}

function getUser(req) {
  try {
    const c = readCookie(req, NAME);
    if (!c) return null;
    const [id, exp, mac] = c.split('.');
    if (!/^\d{17}$/.test(id) || !/^\d+$/.test(exp) || Number(exp) < Date.now() / 1000) return null;
    const want = sign(id + '.' + exp);
    if (!mac || mac.length !== want.length || !crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(want))) return null;
    return id;
  } catch (e) {
    return null;
  }
}

function setUser(res, id) {
  const exp = Math.floor(Date.now() / 1000) + DAYS * 86400;
  const v = id + '.' + exp + '.' + sign(id + '.' + exp);
  res.setHeader('Set-Cookie', `${NAME}=${v}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${DAYS * 86400}`);
}

function clearUser(res) {
  res.setHeader('Set-Cookie', `${NAME}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
}

// requests that change data must come from our own pages
function sameOrigin(req) {
  const o = req.headers.origin;
  if (!o) return false;
  try {
    return new URL(o).host === (req.headers['x-forwarded-host'] || req.headers.host);
  } catch (e) {
    return false;
  }
}

module.exports = { getUser, setUser, clearUser, sameOrigin };
