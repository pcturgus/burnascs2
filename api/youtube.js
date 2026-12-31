// Latest videos from the YouTube channel via the public RSS feed (no API key). Cached 6 h at the CDN.
const CHANNEL = process.env.YT_CHANNEL_ID || 'UCHZIcaZa0ZV2PWHHWN9jFzQ'; // @BurnasCS2

const decode = (s) => String(s || '')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));

module.exports = async (req, res) => {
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
