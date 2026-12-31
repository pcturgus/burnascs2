// Cito API (citoapi.com) proxy for the "Pro scene" tab.
// Free plan = 500 requests / month, so every section is cached hard on Vercel's CDN:
//   s=matches  -> upcoming + recent (2 calls)  every 6 h  ≈ 240 / month
//   s=rankings -> VRS top 20         (1 call)  every 24 h ≈  30 / month
//   s=players  -> leaderboard + VRS   (2 calls) every 24 h ≈  60 / month (also feeds the VRS card)
//   s=match    -> one finished match's scoreboard, on click, cached a year
//   s=transfers-> latest transfers    (2 calls) every 7 d  ≈   9 / month
//   s=bracket  -> one event's bracket (1 call)  every 24 h ≈  30 / month
// Skin prices come from Skinport instead (api/skins.js), so they cost no Cito quota.
const BASE = 'https://api.citoapi.com/api/v1/cs2/';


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
  ev: m.eventSlug || (m.event && m.event.slug) || null,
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
    } else if (s === 'players') {
      // top 200 by rating over 90 days (min 20 maps), kept to players of VRS top-30 teams so the list
      // shows names people know; every stat comes along, so the site re-sorts without new calls.
      const [lb, vrs] = await Promise.all([cito('leaderboards/rating?limit=200', key), cito('rankings/vrs?limit=30', key)]);
      const top = new Set(vrs.map((t) => t.teamId));
      const P = (x) => ({
        name: x.playerName || (x.player && x.player.nickname),
        team: x.teamName,
        img: x.player && !x.player.imageIsPlaceholder ? x.player.imageUrl : null,
        cc: x.player && x.player.countryCode,
        maps: x.maps, rating: x.rating, adr: x.adr, kast: x.kast, kd: x.kd, kills: x.kills, ok: x.openingKills,
      });
      body = {
        players: lb.filter((x) => top.has(x.teamId)).map(P),
        lt: lb.filter((x) => x.player && x.player.countryCode === 'LT').map(P),
        // the VRS list comes with this call anyway, so the ranking card uses it (no separate call)
        teams: vrs.slice(0, 20).map((r) => ({ ...team(r.team, r.teamName), rank: r.rank, points: r.points, change: r.change, region: r.region })),
        date: vrs[0] && vrs[0].rankingDate,
      };
      maxAge = 24 * 3600;
    } else if (s === 'match') {
      // scoreboard of one finished match; finished matches never change, so it's cached for a year
      const id = String((req.query && req.query.id) || '');
      if (!/^cs2-match-[A-Za-z0-9-]{1,60}$/.test(id)) throw Object.assign(new Error('Bad match id'), { status: 400 });
      const d = await cito('matches/' + id + '/player-stats', key);
      const rows = Array.isArray(d) ? d : [];
      const maps = {};
      for (const x of rows) {
        const mk = x.mapId || 'map';
        (maps[mk] = maps[mk] || []).push({
          name: x.playerName, team: x.teamName, tid: x.teamId,
          img: x.player && !x.player.imageIsPlaceholder ? x.player.imageUrl : null,
          k: x.kills, d: x.deaths, a: x.assists, adr: x.adr, kast: x.kast, rating: x.rating, hs: x.headshotPercent, fk: x.firstKills,
        });
      }
      const keys = Object.keys(maps).sort((a, b) => (+(a.match(/map-(\d+)/) || [0, 0])[1]) - (+(b.match(/map-(\d+)/) || [0, 0])[1]));
      body = { maps: keys.map((k) => maps[k]), available: rows.length > 0 };
      maxAge = rows.length ? 365 * 24 * 3600 : 24 * 3600;
    } else if (s === 'transfers') {
      // weekly: latest moves, keeping the ones that touch a VRS top-30 team when there are enough
      const [d, vrs] = await Promise.all([cito('transfers/recent?limit=50', key), cito('rankings/vrs?limit=30', key)]);
      const list = (d && d.transfers) || [];
      const top = new Set(vrs.map((t) => t.teamId));
      const T = (x) => ({
        name: x.playerName, img: x.playerImageIsPlaceholder ? null : x.playerImageUrl,
        from: x.fromTeamIsNoTeam ? null : x.fromTeamName, fromLogo: x.fromTeamLogoIsPlaceholder ? null : x.fromTeamLogoUrl,
        to: x.toTeamIsNoTeam ? null : x.toTeamName, toLogo: x.toTeamLogoUrl || null,
        role: x.role || null, status: x.status || null, date: x.transferDate || x.joinDate || x.detectedAt,
      });
      const big = list.filter((x) => top.has(x.fromTeamId) || top.has(x.toTeamId));
      body = { transfers: (big.length >= 4 ? big : list).slice(0, 12).map(T) };
      maxAge = 7 * 24 * 3600;
    } else if (s === 'bracket') {
      // playoff bracket of the event the site picks (the one with the best-ranked teams), once a day
      const ev = String((req.query && req.query.ev) || '');
      if (!/^[a-z0-9-]{3,140}$/.test(ev)) throw Object.assign(new Error('Bad event'), { status: 400 });
      const d = await cito('events/' + ev + '/bracket', key);
      const B = (d && d.dataAvailable && d.bracket) || [];
      body = {
        event: d && d.eventName,
        available: B.length > 0,
        brackets: B.map((b) => ({
          name: b.name,
          rounds: (b.rounds || []).map((r) => ({
            name: r.name,
            matches: (r.matches || []).map((m) => ({
              id: m.id,
              teams: (m.teams || []).map((t) => ({ name: t.placeholder ? 'TBD' : t.name, logo: t.logoIsPlaceholder ? null : t.logoUrl, score: t.score, win: !!t.winner })),
            })),
          })),
        })),
      };
      maxAge = 24 * 3600;
    } else {
      throw Object.assign(new Error('Unknown section'), { status: 400 });
    }

    body.fetchedAt = new Date().toISOString();
    res.setHeader('Cache-Control', `public, s-maxage=${maxAge}, stale-while-revalidate=${maxAge * 4}`);
    res.status(200).json(body);
  } catch (e) {
    // short cache on errors so a quota/limit error doesn't hammer the API
    res.setHeader('Cache-Control', 'public, s-maxage=600');
    res.status(e.status && e.status < 500 ? e.status : 502).json({ error: String((e && e.message) || e) });
  }
};
