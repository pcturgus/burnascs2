// Copies the `profiles` table from the old Neon database to the new one.
//
// Usage (connection strings come only from environment variables; this script never prints or saves them):
//   OLD_DATABASE_URL=... NEW_DATABASE_URL=... node scripts/migrate-profiles.mjs
//   add --dry-run to only count rows without writing anything
//
// Safe to run again: rows that already exist in the new database (same steam_id or slug) are skipped
// with ON CONFLICT DO NOTHING. The old database is only read, never changed.
import { createRequire } from 'node:module'
import { neon } from '@neondatabase/serverless'

const require = createRequire(import.meta.url)
const { PROFILES_SQL, PROFILE_COLUMNS } = require('../api/_schema.js')

const DRY = process.argv.includes('--dry-run')
const BATCH = 100

// never let a connection string reach the terminal, even inside an error message
const hide = (msg) => String(msg).replace(/postgres(ql)?:\/\/\S+/gi, 'postgres://***').replace(/ep-[a-z0-9-]+(\.[a-z0-9.-]+)?/gi, 'ep-***')
const fail = (msg) => { console.error('Klaida: ' + hide(msg)); process.exit(1) }

const OLD = process.env.OLD_DATABASE_URL || ''
const NEW = process.env.NEW_DATABASE_URL || ''
if (!OLD) fail('nenustatytas OLD_DATABASE_URL')
if (!NEW) fail('nenustatytas NEW_DATABASE_URL')
if (OLD.trim() === NEW.trim()) fail('OLD_DATABASE_URL ir NEW_DATABASE_URL sutampa: tai ta pati bazė')

const oldDb = neon(OLD)
const newDb = neon(NEW)

try {
  const exists = (await oldDb.query("SELECT to_regclass('public.profiles') AS t"))[0].t
  if (!exists) {
    console.log('Senoje bazėje lentelės profiles nėra. Kopijuoti nėra ko.')
    process.exit(0)
  }

  const cols = PROFILE_COLUMNS.join(', ')
  const rows = await oldDb.query(`SELECT ${cols} FROM profiles ORDER BY created_at`)
  console.log(`Senoje bazėje rasta profilių: ${rows.length}`)

  if (DRY) {
    console.log('--dry-run: naujoje bazėje nieko nerašau.')
    process.exit(0)
  }

  await newDb.query(PROFILES_SQL)
  const before = (await newDb.query('SELECT count(*)::int AS n FROM profiles'))[0].n

  let inserted = 0
  for (let i = 0; i < rows.length; i += BATCH) {
    const chunk = rows.slice(i, i + BATCH)
    const params = []
    const values = chunk.map((r) => {
      const ph = PROFILE_COLUMNS.map((c) => {
        params.push(c === 'data' ? JSON.stringify(r.data ?? {}) : r[c])
        return c === 'data' ? `$${params.length}::jsonb` : `$${params.length}`
      })
      return `(${ph.join(', ')})`
    })
    const res = await newDb.query(
      `INSERT INTO profiles (${cols}) VALUES ${values.join(', ')} ON CONFLICT DO NOTHING RETURNING steam_id`,
      params,
    )
    inserted += res.length
    console.log(`  ${Math.min(i + BATCH, rows.length)}/${rows.length}`)
  }

  const after = (await newDb.query('SELECT count(*)::int AS n FROM profiles'))[0].n
  console.log(`Nukopijuota naujų: ${inserted}, praleista (jau buvo): ${rows.length - inserted}`)
  console.log(`Naujoje bazėje profilių: prieš ${before}, dabar ${after}`)
} catch (e) {
  fail(e && e.message ? e.message : e)
}
