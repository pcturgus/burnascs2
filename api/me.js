// The signed-in player's own profile. GET = read, PUT = save, DELETE = remove profile and sign out.
const { db, validSlug, pub, hasDb } = require('./_db');
const { getUser, clearUser, sameOrigin } = require('./_session');

const str = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : '');
const pick = (src, keys, max) => {
  const o = {};
  keys.forEach((k) => { const v = str(src && src[k], max); if (v) o[k] = v; });
  return o;
};

function cleanLinks(l) {
  const o = {};
  const tw = str(l && l.twitch, 120).replace(/^https?:\/\/(www\.)?twitch\.tv\//i, '').replace(/[/?#].*$/, '');
  if (/^[A-Za-z0-9_]{3,25}$/.test(tw)) o.twitch = tw.toLowerCase();
  let yt = str(l && l.youtube, 160).replace(/^https?:\/\/(www\.|m\.)?youtube\.com\//i, '').replace(/[?#].*$/, '');
  if (/^@[A-Za-z0-9._-]{3,40}$/.test(yt) || /^(channel|c)\/[A-Za-z0-9_-]{3,60}$/.test(yt)) o.youtube = yt;
  else if (/^[A-Za-z0-9._-]{3,40}$/.test(yt)) o.youtube = '@' + yt;
  const fc = str(l && l.faceit, 120).replace(/^https?:\/\/(www\.)?faceit\.com\/[a-z]{2}\/players\//i, '').replace(/[/?#].*$/, '');
  if (/^[A-Za-z0-9_-]{2,32}$/.test(fc)) o.faceit = fc;
  return o;
}

function cleanData(d) {
  d = d && typeof d === 'object' ? d : {};
  const settings = pick(d.settings, ['dpi', 'sens', 'res', 'aspect', 'hz', 'scaling'], 24);
  const xh = str(d.settings && d.settings.crosshair, 60);
  if (/^CSGO(-[A-Za-z0-9]{5}){5}$/.test(xh)) settings.crosshair = xh;
  return {
    settings,
    gear: pick(d.gear, ['mouse', 'keyboard', 'headset', 'monitor', 'mousepad'], 60),
    links: cleanLinks(d.links),
    showMatches: d.showMatches !== false,
  };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const id = getUser(req);
  if (req.method === 'GET') {
    if (!hasDb()) return res.status(200).json({ user: null, db: false });
    if (!id) return res.status(200).json({ user: null, db: true });
    try {
      const sql = await db();
      const r = (await sql`SELECT * FROM profiles WHERE steam_id = ${id}`)[0];
      if (!r) { clearUser(res); return res.status(200).json({ user: null, db: true }); }
      return res.status(200).json({ user: pub(r), db: true });
    } catch (e) {
      return res.status(500).json({ error: 'db' });
    }
  }

  if (!id) return res.status(401).json({ error: 'signed_out' });
  if (!sameOrigin(req)) return res.status(403).json({ error: 'forbidden' });

  try {
    const sql = await db();
    if (req.method === 'DELETE') {
      await sql`DELETE FROM profiles WHERE steam_id = ${id}`;
      clearUser(res);
      return res.status(200).json({ ok: true });
    }
    if (req.method === 'PUT') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
      const name = str(b.name, 32);
      if (name.length < 2) return res.status(400).json({ error: 'name' });
      const slug = str(b.slug, 24).toLowerCase();
      if (!validSlug(slug)) return res.status(400).json({ error: 'slug' });
      const taken = (await sql`SELECT 1 FROM profiles WHERE slug = ${slug} AND steam_id <> ${id}`)[0];
      if (taken) return res.status(409).json({ error: 'slug_taken' });
      const bio = str(b.bio, 300);
      const data = cleanData(b.data);
      const visible = b.visible !== false;
      const r = (await sql`UPDATE profiles SET name = ${name}, slug = ${slug}, bio = ${bio}, data = ${JSON.stringify(data)}::jsonb,
        visible = ${visible}, updated_at = now() WHERE steam_id = ${id} RETURNING *`)[0];
      if (!r) return res.status(404).json({ error: 'missing' });
      return res.status(200).json({ user: pub(r) });
    }
    return res.status(405).json({ error: 'method' });
  } catch (e) {
    return res.status(500).json({ error: 'db' });
  }
};
