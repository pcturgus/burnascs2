// Neon (Postgres) connection + profiles table. Files starting with _ are not Vercel functions.
const { neon } = require('@neondatabase/serverless');
const { PROFILES_SQL } = require('./_schema');

// Only DATABASE_URL: no fallback to POSTGRES_URL etc., so a leftover integration variable can never point at another database.
const URL = process.env.DATABASE_URL || '';
const OWNER = process.env.STEAM64_ID || '76561197970987115';
let sql = null;
let ready = null;

function db() {
  if (!URL) {
    const e = new Error('Database is not connected (DATABASE_URL is missing)');
    e.code = 'NO_DB';
    throw e;
  }
  if (!sql) sql = neon(URL);
  if (!ready) {
    ready = (async () => {
      await sql.query(PROFILES_SQL);
    })().catch((e) => { ready = null; throw e; });
  }
  return ready.then(() => sql);
}

const RESERVED = new Set(['admin', 'api', 'p', 'burnas', 'profilis', 'zaidejai', 'privatumas', 'login', 'logout', 'me', 'steam', 'settings', 'null', 'undefined']);

function slugify(s) {
  const base = String(s || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9_-]/g, '')
    .replace(/-+/g, '-').replace(/^[-_]+|[-_]+$/g, '')
    .slice(0, 24);
  return base;
}

const validSlug = (s) => /^[a-z0-9][a-z0-9_-]{2,23}$/.test(s) && !RESERVED.has(s);

// public shape of a row
function pub(r) {
  if (!r) return null;
  return {
    steamId: r.steam_id, slug: r.slug, name: r.name, avatar: r.avatar, bio: r.bio,
    data: r.data || {}, visible: r.visible, premier: r.premier, faceitLevel: r.faceit_level,
    faceitElo: r.faceit_elo, hasLeetify: r.has_leetify, createdAt: r.created_at,
  };
}

module.exports = { db, slugify, validSlug, pub, OWNER, hasDb: () => !!URL };
