// One place for the database schema: used by the API (api/_db.js) and by scripts/migrate-profiles.mjs.
const PROFILES_SQL = `CREATE TABLE IF NOT EXISTS profiles (
  steam_id text PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  avatar text,
  bio text NOT NULL DEFAULT '',
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  visible boolean NOT NULL DEFAULT true,
  premier integer,
  faceit_level integer,
  faceit_elo integer,
  has_leetify boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  last_login timestamptz NOT NULL DEFAULT now()
)`;

const PROFILE_COLUMNS = ['steam_id', 'slug', 'name', 'avatar', 'bio', 'data', 'visible', 'premier', 'faceit_level', 'faceit_elo', 'has_leetify', 'created_at', 'updated_at', 'last_login'];

module.exports = { PROFILES_SQL, PROFILE_COLUMNS };
