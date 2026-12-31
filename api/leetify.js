const OWNER = process.env.STEAM64_ID || '76561197970987115';
const KNOWN_PEAK = Number(process.env.PREMIER_PEAK || 26958);

module.exports = async (req, res) => {
  const qid = req.query && req.query.id ? String(req.query.id) : '';
  if (qid && !/^\d{17}$/.test(qid)) return res.status(400).json({ error: 'bad id' });
  const STEAM64 = qid || OWNER;
  const isOwner = STEAM64 === OWNER;
  try {
    const headers = { Accept: 'application/json' };
    if (process.env.LEETIFY_API_KEY) headers._leetify_key = process.env.LEETIFY_API_KEY;
    const base = 'https://api-public.cs-prod.leetify.com/v3/profile';
    const q = '?steam64_id=' + encodeURIComponent(STEAM64);

    let r = await fetch(base + q, { headers });
    if (!r.ok) {
      await new Promise((ok) => setTimeout(ok, 800));
      r = await fetch(base + q, { headers });
    }
    if (r.status === 404) {
      res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
      return res.status(404).json({ error: 'not_found' });
    }
    if (!r.ok) throw new Error('Leetify responded with HTTP ' + r.status);
    const d = await r.json();

    // detailed per-match stats (kills, deaths, ADR ...) - optional, the page still works without them
    const extra = {};
    const mates = {}; // steam64 -> { id, name, n, w, l, t }
    const outcomeById = {};
    (d.recent_matches || []).forEach((m) => { outcomeById[m.id] = m.outcome; });
    const teamOf = (x) => x.initial_team_number ?? x.team_number ?? x.team ?? x.team_id ?? null;
    let debugSample = null;
    let rawMatch = null, statsCount = [];
    try {
      const mr = await fetch(base + '/matches' + q, { headers });
      if (mr.ok) {
        const list = await mr.json();
        (Array.isArray(list) ? list : []).forEach((mt) => {
          const all = mt.stats || [];
          const st = all.find((x) => String(x.steam64_id) === String(STEAM64)) || all[0];
          if (!st) return;
          if (!debugSample) debugSample = { matchKeys: Object.keys(mt), statKeys: Object.keys(st) };
          if (!rawMatch) rawMatch = { ...mt, stats: [st] };
          if (statsCount.length < 10) statsCount.push(all.length);
          // teammates: same team as me
          const myTeam = teamOf(st);
          const out = outcomeById[mt.id] || mt.outcome;
          if (myTeam != null) {
            all.forEach((x) => {
              if (String(x.steam64_id) === String(STEAM64) || teamOf(x) !== myTeam) return;
              const id = String(x.steam64_id);
              const o = (mates[id] ||= { id, name: x.name || x.player_name || x.nickname || id, n: 0, w: 0, l: 0, t: 0 });
              o.n++;
              if (out === 'win') o.w++; else if (out === 'loss') o.l++; else o.t++;
            });
          }
          extra[mt.id] = {
            k: st.total_kills, d: st.total_deaths, a: st.total_assists, adr: st.dpr, dmg: st.total_damage,
            mvp: st.mvps, hsk: st.total_hs_kills, mk: [st.multi2k, st.multi3k, st.multi4k, st.multi5k],
            trd: st.trade_kills_succeed, tro: st.trade_kill_opportunities,
            flh: st.flashbang_hit_foe, flt: st.flashbang_thrown, he: st.he_foes_damage_avg,
            ctl: st.ct_leetify_rating, tl: st.t_leetify_rating, rs: st.rounds_survived_percentage,
            cs: st.counter_strafing_shots_good_ratio, rc: st.rounds_count,
            bp: mt.has_banned_player ? 1 : undefined,
          };
        });
      }
    } catch (e) { /* ignore */ }

    let teammates = Object.values(mates).filter((o) => o.n >= 2).sort((a, b) => b.n - a.n || b.w - a.w).slice(0, 12);
    // fallback: Leetify's own teammate list (games only, no win/loss)
    if (!teammates.length && Array.isArray(d.recent_teammates)) {
      teammates = d.recent_teammates.slice(0, 12).map((x) => ({
        id: String(x.steam64_id), name: x.name || x.steam_nickname || String(x.steam64_id),
        n: x.recent_matches_count || x.matches_count || 0, w: null, l: null, t: null,
      }));
    }

    // Steam avatars: Steam Web API if STEAM_API_KEY is set (1 request), otherwise public profile XML (no key)
    try {
      const ids = teammates.map((m) => m.id).filter((id) => /^\d{17}$/.test(id));
      const av = {};
      if (ids.length && process.env.STEAM_API_KEY) {
        const sr = await fetch('https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?key=' + process.env.STEAM_API_KEY + '&steamids=' + ids.join(','));
        if (sr.ok) {
          const sj = await sr.json();
          ((sj.response && sj.response.players) || []).forEach((p) => { av[p.steamid] = { img: p.avatarfull || p.avatarmedium, name: p.personaname }; });
        }
      } else if (ids.length) {
        await Promise.all(ids.map(async (id) => {
          try {
            const xr = await fetch('https://steamcommunity.com/profiles/' + id + '/?xml=1', { signal: AbortSignal.timeout(3500) });
            if (!xr.ok) return;
            const x = await xr.text();
            const img = (x.match(/<avatarFull><!\[CDATA\[(.*?)\]\]><\/avatarFull>/) || [])[1];
            const name = (x.match(/<steamID><!\[CDATA\[(.*?)\]\]><\/steamID>/) || [])[1];
            if (img) av[id] = { img, name };
          } catch (e) { /* ignore */ }
        }));
      }
      teammates.forEach((m) => {
        const a = av[m.id];
        if (!a) return;
        m.avatar = a.img;
        if (a.name && (!m.name || m.name === m.id)) m.name = a.name;
      });
    } catch (e) { /* avatars are optional */ }

    if (req.query && req.query.debug === 'full') {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({
        profile: { ...d, recent_matches: (d.recent_matches || []).slice(0, 1), recent_teammates: (d.recent_teammates || []).slice(0, 3) },
        recentMatchesCount: (d.recent_matches || []).length,
        sources: (d.recent_matches || []).reduce((o, m) => { const k = m.data_source + '/' + m.rank_type; o[k] = (o[k] || 0) + 1; return o; }, {}),
        banned: Object.values(extra).filter((x) => x.bp).length,
        matchesEndpoint: { statsPerMatch: statsCount, sample: rawMatch },
      });
    }
    if (req.query && req.query.debug) {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ debugSample, teammates, profileKeys: Object.keys(d), recent_teammates: d.recent_teammates || null });
    }

    const pr = (d.recent_matches || [])
      .filter((m) => m.rank_type === 11 && typeof m.rank === 'number')
      .map((m) => m.rank);
    const peak = Math.max(isOwner ? KNOWN_PEAK : 0, (d.ranks && d.ranks.premier) || 0, ...pr);
    const s = d.stats || {};

    const out = {
      fetchedAt: new Date().toISOString(),
      name: d.name,
      winrate: d.winrate,
      total_matches: d.total_matches,
      ranks: {
        leetify: d.ranks && d.ranks.leetify,
        premier: d.ranks && d.ranks.premier,
        faceit: d.ranks && d.ranks.faceit,
        faceit_elo: d.ranks && d.ranks.faceit_elo,
        wingman: d.ranks && d.ranks.wingman,
        renown: d.ranks && d.ranks.renown,
        competitive: ((d.ranks && d.ranks.competitive) || []).map((c) => ({ m: c.map_name, r: c.rank })),
      },
      first_match_date: d.first_match_date,
      bans: Array.isArray(d.bans) ? d.bans.length : 0,
      premier_peak: peak,
      teammates,
      rating: {
        aim: d.rating && d.rating.aim,
        positioning: d.rating && d.rating.positioning,
        utility: d.rating && d.rating.utility,
        clutch: d.rating && d.rating.clutch,
        opening: d.rating && d.rating.opening,
        ct_leetify: d.rating && d.rating.ct_leetify,
        t_leetify: d.rating && d.rating.t_leetify,
      },
      recent_matches: (d.recent_matches || []).slice(0, 100).map((m) => ({
        i: m.id, t: m.finished_at, ds: m.data_source, o: m.outcome, r: m.rank, rt: m.rank_type, m: m.map_name, s: m.score,
        l: m.leetify_rating, rx: m.reaction_time_ms, pa: m.preaim, ac: m.accuracy_enemy_spotted,
        hs: m.accuracy_head, sp: m.spray_accuracy,
        ...(extra[m.id] || {}),
      })),
      stats: { ...s },
    };

    // keep the cached ranks in the players list fresh (one cheap UPDATE per CDN refresh)
    if (!isOwner) {
      try {
        const { db, hasDb } = require('./_db');
        if (hasDb()) {
          const sql = await db();
          const k = d.ranks || {};
          await sql`UPDATE profiles SET has_leetify = true, premier = ${k.premier || null}, faceit_level = ${k.faceit || null}, faceit_elo = ${k.faceit_elo || null} WHERE steam_id = ${STEAM64}`;
        }
      } catch (e) { /* optional */ }
    }

    res.setHeader('Cache-Control', 'public, s-maxage=21600, stale-while-revalidate=86400');
    res.status(200).json(out);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ error: String((e && e.message) || e) });
  }
};
