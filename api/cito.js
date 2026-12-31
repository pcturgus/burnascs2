// Cito API (citoapi.com) proxy for the "Pro scene" tab.
// Free plan = 500 requests / month, so every section is cached hard on Vercel's CDN:
//   s=matches  -> upcoming + recent (2 calls)  every 6 h  ≈ 240 / month
//   s=rankings -> VRS top 20         (1 call)  every 24 h ≈  30 / month
//   s=skins    -> one of a fixed list (1 call) every 7 d per skin
// Skin queries are whitelisted so visitors can't burn the monthly quota.
const BASE = 'https://api.citoapi.com/api/v1/cs2/';

const SKINS = ['AWP | Dragon Lore', 'AK-47 | Fire Serpent', 'M4A4 | Howl', 'AWP | Asiimov', 'AK-47 | Redline', 'Karambit | Doppler', 'Butterfly Knife | Fade', 'Sport Gloves | Vice'];

async function cito(path, key) {
  const r = await fetch(BASE + path, { headers: { 'x-api-key': key } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.success === false) {
    const msg = (j.error && (j.error.message || j.error)) || j.message || 'HTTP ' + r.status;
    const e = new Error(String(msg));
    e.status = r.status;
    throw e;
  }
  return j.data || [];
}

const team = (t, name, score) => ({
  name: (t && t.name) || name || 'TBD',
  tag: t && t.teamTag,
  logo: t && !t.logoIsPlaceholder ? t.logoUrl : null,
  cc: t && t.countryCode,
  rank: t && (t.vrsRanking || t.worldRanking),
  score: score == null ? null : score,
});

const match = (m) => ({
  id: m.id,
  at: m.startsAt,
  status: m.status,
  bo: m.bestOf,
  event: (m.event && m.event.name) || m.eventName,
  eventLogo: (m.event && m.event.imageUrl) || m.eventLogoUrl || null,
  t1: team(m.team1, m.team1Name, m.team1Score),
  t2: team(m.team2, m.team2Name, m.team2Score),
  win: m.winnerTeamId ? (m.winnerTeamId === m.team1Id ? 1 : m.winnerTeamId === m.team2Id ? 2 : 0) : 0,
  maps: (m.maps || []).filter((x) => x.mapName).map((x) => ({ n: x.mapName, a: x.team1Score, b: x.team2Score })),
  stream: Array.isArray(m.streamLinks) && m.streamLinks[0] ? m.streamLinks[0].url || m.streamLinks[0] : null,
});

module.exports = async (req, res) => {
  const s = String((req.query && req.query.s) || 'matches');
  try {
    const key = process.env.CITO_API_KEY;
    if (!key) throw Object.assign(new Error('CITO_API_KEY is not set'), { status: 500 });

    let body, maxAge;
    if (s === 'matches') {
      const [up, rec] = await Promise.all([cito('matches/upcoming?limit=50', key), cito('matches/recent?limit=50', key)]);
      // prefer matches with a top-60 team; fill up with the rest if there are too few
      const best = (m) => Math.min(m.t1.rank || 999, m.t2.rank || 999);
      const pick = (list, asc) => {
        const all = list.map(match);
        const top = all.filter((m) => best(m) <= 60 || m.status === 'live');
        const out = (top.length >= 6 ? top : top.concat(all.filter((m) => !top.includes(m)))).slice(0, 12);
        return out.sort((a, b) => (asc ? 1 : -1) * (+new Date(a.at) - +new Date(b.at)));
      };
      body = { upcoming: pick(up, true), recent: pick(rec, false) };
      maxAge = 6 * 3600;
    } else if (s === 'rankings') {
      const d = await cito('rankings/vrs?limit=20', key);
      body = {
        teams: d.map((r) => ({ ...team(r.team, r.teamName), rank: r.rank, points: r.points, change: r.change, region: r.region })),
        date: d[0] && d[0].rankingDate,
      };
      maxAge = 24 * 3600;
    } else if (s === 'skins') {
      const q = String((req.query && req.query.q) || SKINS[0]);
      if (!SKINS.includes(q)) throw Object.assign(new Error('Unknown skin'), { status: 400 });
      const d = await cito('skins?q=' + encodeURIComponent(q) + '&limit=12', key);
      body = {
        q,
        list: SKINS,
        items: d
          .filter((x) => x.latestPrice != null)
          .sort((a, b) => b.latestPrice - a.latestPrice)
          .map((x) => ({ name: x.marketHashName, img: x.imageUrl, price: x.latestPrice, cur: x.latestCurrency || 'USD', rarity: x.rarity, st: !!x.stattrak, sv: !!x.souvenir, ext: x.exterior })),
      };
      maxAge = 7 * 24 * 3600;
    } else {
      throw Object.assign(new Error('Unknown section'), { status: 400 });
    }

    body.fetchedAt = new Date().toISOString();
    res.setHeader('Cache-Control', `public, s-maxage=${maxAge}, stale-while-revalidate=${maxAge * 4}`);
    res.status(200).json(body);
  } catch (e) {
    // short cache on errors so a quota/limit error doesn't hammer the API
    res.setHeader('Cache-Control', 'public, s-maxage=600');
    res.status(e.status && e.status < 500 ? e.status : 502).json({ error: String((e && e.message) || e), skins: SKINS });
  }
};
