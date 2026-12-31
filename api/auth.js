// Steam sign-in (OpenID 2.0). ?a=login -> Steam, ?a=cb -> back from Steam, POST ?a=logout
const { db, slugify, validSlug } = require('./_db');
const { setUser, clearUser, sameOrigin } = require('./_session');

const OP = 'https://steamcommunity.com/openid/login';
const NS = 'http://specs.openid.net/auth/2.0';

const origin = (req) => {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, '');
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  return 'https://' + host;
};

async function steamInfo(id) {
  try {
    if (process.env.STEAM_API_KEY) {
      const r = await fetch('https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?key=' + process.env.STEAM_API_KEY + '&steamids=' + id, { signal: AbortSignal.timeout(5000) });
      const p = r.ok && ((await r.json()).response.players || [])[0];
      if (p) return { name: p.personaname, avatar: p.avatarfull || p.avatarmedium };
    }
    const r = await fetch('https://steamcommunity.com/profiles/' + id + '/?xml=1', { signal: AbortSignal.timeout(5000) });
    if (!r.ok) return {};
    const x = await r.text();
    return {
      name: (x.match(/<steamID><!\[CDATA\[(.*?)\]\]><\/steamID>/) || [])[1],
      avatar: (x.match(/<avatarFull><!\[CDATA\[(.*?)\]\]><\/avatarFull>/) || [])[1],
    };
  } catch (e) {
    return {};
  }
}

async function leetifyInfo(id) {
  try {
    const headers = { Accept: 'application/json' };
    if (process.env.LEETIFY_API_KEY) headers._leetify_key = process.env.LEETIFY_API_KEY;
    const r = await fetch('https://api-public.cs-prod.leetify.com/v3/profile?steam64_id=' + id, { headers, signal: AbortSignal.timeout(6000) });
    if (!r.ok) return { has: false };
    const d = await r.json();
    const k = d.ranks || {};
    return { has: true, name: d.name, premier: k.premier || null, level: k.faceit || null, elo: k.faceit_elo || null };
  } catch (e) {
    return { has: false };
  }
}

async function verify(q) {
  const body = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) if (k.startsWith('openid.')) body.set(k, String(v));
  body.set('openid.mode', 'check_authentication');
  const r = await fetch(OP, { method: 'POST', body, headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: AbortSignal.timeout(8000) });
  const txt = await r.text();
  return /is_valid\s*:\s*true/.test(txt);
}

module.exports = async (req, res) => {
  const a = (req.query && req.query.a) || '';
  res.setHeader('Cache-Control', 'no-store');
  const base = origin(req);

  if (a === 'login') {
    const p = new URLSearchParams({
      'openid.ns': NS,
      'openid.mode': 'checkid_setup',
      'openid.return_to': base + '/api/auth?a=cb',
      'openid.realm': base,
      'openid.identity': NS + '/identifier_select',
      'openid.claimed_id': NS + '/identifier_select',
    });
    res.statusCode = 302;
    res.setHeader('Location', OP + '?' + p.toString());
    return res.end();
  }

  if (a === 'logout') {
    if (req.method !== 'POST' || !sameOrigin(req)) return res.status(403).json({ error: 'forbidden' });
    clearUser(res);
    return res.status(200).json({ ok: true });
  }

  if (a === 'cb') {
    const fail = (why) => { res.statusCode = 302; res.setHeader('Location', '/zaidejai?login=' + why); res.end(); };
    try {
      const q = req.query || {};
      const claimed = String(q['openid.claimed_id'] || '');
      const m = claimed.match(/^https:\/\/steamcommunity\.com\/openid\/id\/(\d{17})$/);
      if (q['openid.mode'] !== 'id_res' || !m) return fail('cancel');
      if (q['openid.op_endpoint'] !== OP) return fail('error');
      if (!String(q['openid.return_to'] || '').startsWith(base + '/api/auth')) return fail('error');
      if (!(await verify(q))) return fail('error');
      const id = m[1];

      const sql = await db();
      const [st, le] = await Promise.all([steamInfo(id), leetifyInfo(id)]);
      const old = (await sql`SELECT steam_id FROM profiles WHERE steam_id = ${id}`)[0];
      if (old) {
        await sql`UPDATE profiles SET avatar = COALESCE(${st.avatar || null}, avatar), last_login = now(),
          has_leetify = ${le.has}, premier = COALESCE(${le.premier ?? null}, premier),
          faceit_level = COALESCE(${le.level ?? null}, faceit_level), faceit_elo = COALESCE(${le.elo ?? null}, faceit_elo)
          WHERE steam_id = ${id}`;
      } else {
        const name = String(st.name || le.name || 'Player').slice(0, 32);
        let s = slugify(name);
        if (!validSlug(s)) s = 'player-' + id.slice(-5);
        let slug = s;
        for (let i = 2; i < 30; i++) {
          const taken = (await sql`SELECT 1 FROM profiles WHERE slug = ${slug}`)[0];
          if (!taken && validSlug(slug)) break;
          slug = (s.slice(0, 20) + '-' + i);
        }
        await sql`INSERT INTO profiles (steam_id, slug, name, avatar, has_leetify, premier, faceit_level, faceit_elo)
          VALUES (${id}, ${slug}, ${name}, ${st.avatar || null}, ${le.has}, ${le.premier ?? null}, ${le.level ?? null}, ${le.elo ?? null})
          ON CONFLICT (steam_id) DO NOTHING`;
      }
      setUser(res, id);
      res.statusCode = 302;
      res.setHeader('Location', old ? '/profilis' : '/profilis?naujas=1');
      return res.end();
    } catch (e) {
      return fail(e && e.code === 'NO_DB' ? 'nodb' : 'error');
    }
  }

  res.status(400).json({ error: 'unknown action' });
};
