// Current Skinport prices (cheapest listing per wear) for knives, gloves and the main rifles/pistols,
// merged with skin metadata (weapon, pattern, image). Powers combos, loadouts, sets and wear value.
// Skinport /v1/items is public (no key); cached here for 6 h.
const META = require('./_skinmeta.json');
const STEAM = 'https://community.akamai.steamstatic.com/economy/image/';
const WEARS = { 'Factory New': 'FN', 'Minimal Wear': 'MW', 'Field-Tested': 'FT', 'Well-Worn': 'WW', 'Battle-Scarred': 'BS' };
const WEAR_RE = /\s*\((Factory New|Minimal Wear|Field-Tested|Well-Worn|Battle-Scarred)\)$/;

let mem = { at: 0, body: null };

module.exports = async (req, res) => {
  try {
    if (!mem.body || Date.now() - mem.at > 3 * 3600e3) {
      const r = await fetch('https://api.skinport.com/v1/items?app_id=730&currency=EUR&tradable=0', { headers: { 'Accept-Encoding': 'br' } });
      if (!r.ok) throw new Error('Skinport HTTP ' + r.status);
      const all = await r.json();
      const map = new Map();
      for (const x of all) {
        const name = x.market_hash_name || '';
        if (/StatTrak™|^Souvenir /.test(name)) continue; // plain versions only
        const wm = name.match(WEAR_RE);
        if (!wm) continue;
        const base = name.replace(/^★\s*/, '').replace(WEAR_RE, '');
        const m = META[base];
        if (!m) continue;
        const price = x.min_price;
        if (price == null || !x.quantity) continue;
        let e = map.get(base);
        if (!e) { e = { n: base, w: m.w, p: m.p, c: m.c, r: m.r, i: STEAM + m.i + '/256fx256f', pr: {}, sp: {}, q: 0, u: {} }; map.set(base, e); }
        const k = WEARS[wm[1]];
        if (e.pr[k] == null || price < e.pr[k]) { e.pr[k] = price; e.u[k] = x.item_page || null; }
        if (x.suggested_price != null) e.sp[k] = x.suggested_price; // Skinport's fair-price estimate, steadier than one listing
        e.q += x.quantity;
      }
      mem = { at: Date.now(), body: { items: [...map.values()], currency: 'EUR', fetchedAt: new Date().toISOString() } };
    }
    res.setHeader('Cache-Control', 'public, s-maxage=21600, stale-while-revalidate=86400');
    res.status(200).json(mem.body);
  } catch (e) {
    res.setHeader('Cache-Control', 'public, s-maxage=600');
    res.status(502).json({ error: String((e && e.message) || e) });
  }
};
