// Public profiles. ?slug=name -> one profile; otherwise a searchable list (?q=, ?f=p20|f10|tw)
const { db, pub, hasDb, OWNER } = require('./_db');

module.exports = async (req, res) => {
  if (!hasDb()) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).json({ error: 'nodb' });
  }
  try {
    const sql = await db();
    const q = req.query || {};
    if (q.slug) {
      const slug = String(q.slug).toLowerCase().slice(0, 24);
      const r = (await sql`SELECT * FROM profiles WHERE slug = ${slug}`)[0];
      res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
      if (!r) return res.status(404).json({ error: 'not_found' });
      return res.status(200).json({ profile: pub(r) });
    }
    const term = String(q.q || '').trim().slice(0, 32);
    const like = '%' + term.replace(/[\\%_]/g, (c) => '\\' + c) + '%';
    const f = String(q.f || '');
    const rows = await sql`SELECT * FROM profiles
      WHERE visible AND steam_id <> ${OWNER}
        AND (${term} = '' OR name ILIKE ${like} OR slug ILIKE ${like})
        AND (${f} <> 'p20' OR premier >= 20000)
        AND (${f} <> 'f10' OR faceit_level >= 10)
        AND (${f} <> 'tw' OR data->'links'->>'twitch' IS NOT NULL)
      ORDER BY premier DESC NULLS LAST, created_at DESC
      LIMIT 60`;
    const total = (await sql`SELECT count(*)::int AS n FROM profiles WHERE visible AND steam_id <> ${OWNER}`)[0].n;
    res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=120');
    return res.status(200).json({
      total,
      profiles: rows.map((r) => {
        const p = pub(r);
        return { slug: p.slug, name: p.name, avatar: p.avatar, premier: p.premier, faceitLevel: p.faceitLevel, faceitElo: p.faceitElo, twitch: (p.data.links || {}).twitch || null, hasLeetify: p.hasLeetify };
      }),
    });
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(500).json({ error: 'db' });
  }
};
