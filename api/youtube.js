// Latest videos from the YouTube channel via the public RSS feed (no API key). Cached 6 h at the CDN.
const CHANNEL = process.env.YT_CHANNEL_ID || 'UCHZIcaZa0ZV2PWHHWN9jFzQ'; // @BurnasCS2

const decode = (s) => String(s || '')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));

// Is the channel live right now? Reads the public /live page (no API key). ?live=1[&ch=UC…|&handle=@name]
async function liveCheck(req, res) {
  const q = req.query || {};
  let path = 'channel/' + CHANNEL;
  if (q.ch) {
    if (!/^UC[\w-]{22}$/.test(String(q.ch))) return res.status(400).json({ error: 'bad channel' });
    path = 'channel/' + q.ch;
  } else if (q.handle) {
    const h = String(q.handle).replace(/^@/, '');
    if (!/^[A-Za-z0-9._-]{3,40}$/.test(h)) return res.status(400).json({ error: 'bad handle' });
    path = '@' + h;
  }
  try {
    const r = await fetch('https://www.youtube.com/' + path + '/live', {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36', 'Accept-Language': 'en-US,en;q=0.9', Cookie: 'CONSENT=YES+1; SOCS=CAI' },
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw new Error('YouTube HTTP ' + r.status);
    const html = await r.text();
    // YouTube serves servers a lighter page: no canonical link, but the player data (videoDetails) is there.
    // videoDetails.isLive is true only while the stream is on air (not for scheduled or ended streams).
    const vd = html.match(/"videoDetails":\{"videoId":"([\w-]{11})"([\s\S]{0,6000})/)
    const vdLive = !!vd && (vd[2].match(/"isLive":(true|false)/) || [])[1] === 'true'
    const canon = (html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})"/) || [])[1]
    const id = vd ? vd[1] : canon
    const live = vd ? vdLive : !!canon && /"liveBroadcastDetails":\{"isLiveNow":true/.test(html);
    const out = { live };
    if (q.debug === 'embed') {
      const cid = path.startsWith('channel/') ? path.slice(8) : (html.match(/"externalId":"(UC[\w-]{22})"/) || html.match(/"channelId":"(UC[\w-]{22})"/) || [])[1];
      const er = await fetch('https://www.youtube.com/embed/live_stream?channel=' + cid, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36', 'Accept-Language': 'en-US,en;q=0.9' } });
      const eh = await er.text();
      out.embed = { cid, status: er.status, len: eh.length, vids: [...new Set(eh.match(/"videoId":"[\w-]{11}"/g) || [])].slice(0, 3), isLive: (eh.match(/"isLive(Now|Content)?":\s*\w+/g) || []).slice(0, 4), offline: /LIVE_STREAM_OFFLINE|liveStreamOffline/.test(eh), title: (eh.match(/<title>([^<]{0,80})/) || [])[1], status2: (eh.match(/"playabilityStatus":\{"status":"(\w+)"/) || [])[1] };
    }
    if (q.debug) out.debug = { status: r.status, url: r.url.replace(/[?#].*$/, ''), len: html.length, canonical: !!id, lbd: /"liveBroadcastDetails"/.test(html), isLiveNow: (html.match(/"isLiveNow":\s*\w+/) || [])[0] || null, consent: /consent\.youtube|before you continue/i.test(html), title: (html.match(/<title>([^<]{0,80})/) || [])[1], liveNowBadge: (html.match(/BADGE_STYLE_TYPE_LIVE_NOW/g) || []).length, styleLive: (html.match(/"style":"LIVE"/g) || []).length, watchIds: [...new Set((html.match(/watch\?v=[\w-]{11}/g) || []))].slice(0, 3), ogUrl: (html.match(/<meta property="og:url" content="([^"]+)"/) || [])[1], isLiveTrue: /"isLive":true/.test(html) };
    if (live) {
      out.id = id;
      out.title = decode((vd && (vd[2].match(/"title":"((?:[^"\\]|\\.)*)"/) || [])[1]) || (html.match(/<meta name="title" content="([^"]*)"/) || [])[1]).replace(/\\u0026/g, '&').replace(/\\"/g, '"');
      const v = (html.match(/"concurrentViewers":"(\d+)"/) || html.match(/"originalViewCount":"(\d+)"/) || [])[1];
      if (v) out.viewers = Number(v);
    }
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
    return res.status(200).json(out);
  } catch (e) {
    res.setHeader('Cache-Control', 'public, s-maxage=60');
    return res.status(502).json({ error: String((e && e.message) || e) });
  }
}

module.exports = async (req, res) => {
  if (req.query && req.query.live) return liveCheck(req, res);
  try {
    const r = await fetch('https://www.youtube.com/feeds/videos.xml?channel_id=' + CHANNEL, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error('YouTube feed HTTP ' + r.status);
    const xml = await r.text();
    const videos = (xml.match(/<entry>[\s\S]*?<\/entry>/g) || []).map((e) => {
      const id = (e.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/) || [])[1];
      const t = decode((e.match(/<media:title>([\s\S]*?)<\/media:title>/) || e.match(/<title>([\s\S]*?)<\/title>/) || [])[1]);
      const published = (e.match(/<published>([^<]+)<\/published>/) || [])[1];
      const views = Number((e.match(/<media:statistics views="(\d+)"/) || [])[1] || 0);
      return id ? { id, t, published, views, th: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` } : null;
    }).filter(Boolean).slice(0, 12);
    res.setHeader('Cache-Control', 'public, s-maxage=21600, stale-while-revalidate=86400');
    res.status(200).json({ videos });
  } catch (e) {
    res.setHeader('Cache-Control', 'public, s-maxage=600');
    res.status(502).json({ error: String((e && e.message) || e) });
  }
};
