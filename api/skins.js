// Biggest CS2 skin price moves, from Skinport's free public sales history (no key needed).
// One request returns every item's 24 h / 7 d / 30 d sales stats; we compare the last 24 h median
// with the 7-day median, so the list changes every day. Cached on Vercel's CDN for 6 h
// (Skinport allows 8 requests per 5 minutes).
const IMG = require('./_skinimg.json'); // "Weapon | Skin" -> Steam economy image hash (from ByMykel/CSGO-API)
const STEAM = 'https://community.akamai.steamstatic.com/economy/image/';
const WEAR = /\s*\((Factory New|Minimal Wear|Field-Tested|Well-Worn|Battle-Scarred)\)$/;
const SKIP = /^(Sticker|Graffiti|Sealed Graffiti|Patch|Charm|Music Kit|Souvenir Charm)\b|Case$|Capsule|Package|Pin$|Pass$|Key$/;

let mem = { at: 0, body: null };

module.exports = async (req, res) => {
  try {
    if (!mem.body || Date.now() - mem.at > 3 * 3600e3) {
      const r = await fetch('https://api.skinport.com/v1/sales/history?app_id=730&currency=EUR', { headers: { 'Accept-Encoding': 'br' } });
      if (!r.ok) throw new Error('Skinport HTTP ' + r.status);
      const all = await r.json();
      const rows = [];
      for (const x of all) {
        const name = x.market_hash_name || '';
        const bare = name.replace(/^(★\s*)?(StatTrak™\s*)?(Souvenir\s*)?/, '');
        if (SKIP.test(bare) || !bare.includes(' | ')) continue;
        const a = x.last_24_hours, b = x.last_7_days;
        if (!a || !b || !a.median || !b.median || a.volume < 3 || b.volume < 15 || a.median < 5) continue;
        const ch = (a.median - b.median) / b.median;
        if (Math.abs(ch) > 0.5 || Math.abs(ch) < 0.02) continue; // drop outliers and noise
        const base = bare.replace(WEAR, '');
        const hash = IMG[base];
        rows.push({
          name,
          skin: base,
          wear: (bare.match(WEAR) || [])[1] || null,
          st: name.includes('StatTrak™'),
          sv: /^Souvenir /.test(name),
          knife: name.startsWith('★'),
          img: hash ? STEAM + hash + '/256fx256f' : null,
          price: a.median,
          prev: b.median,
          ch: Math.round(ch * 1000) / 10,
          vol: a.volume,
          url: x.item_page || null,
        });
      }
      rows.sort((p, q) => p.ch - q.ch);
      mem = {
        at: Date.now(),
        body: {
          drops: rows.filter((r) => r.ch < 0).slice(0, 24),
          rises: rows.filter((r) => r.ch > 0).reverse().slice(0, 24),
          currency: 'EUR',
          fetchedAt: new Date().toISOString(),
        },
      };
    }
    res.setHeader('Cache-Control', 'public, s-maxage=21600, stale-while-revalidate=86400');
    res.status(200).json(mem.body);
  } catch (e) {
    res.setHeader('Cache-Control', 'public, s-maxage=600');
    res.status(502).json({ error: String((e && e.message) || e) });
  }
};
