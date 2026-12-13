import { randomBytes } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { config } from 'dotenv'
import { Client } from 'pg'
import { localDatabaseUrl } from '../src/lib/database'

// A local demo starts from an empty database. Never run destructive migrations
// over an existing installation or use a remote database for the fixtures.
async function setup() {
  if (!existsSync('.env')) {
    const example = readFileSync('.env.example', 'utf8')
    const secret = randomBytes(32).toString('hex')
    writeFileSync('.env', example.replace(/^NEXTAUTH_SECRET=$/m, 'NEXTAUTH_SECRET=' + secret), {
      flag: 'wx', mode: 0o600,
    })
  }
  config()
  const connectionString = localDatabaseUrl()
  if (!process.env.NEXTAUTH_SECRET) throw new Error('Provide a local NEXTAUTH_SECRET in .env.')
  const client = new Client({ connectionString })
  await client.connect()
  try {
    await client.query('BEGIN')
    const tables = await client.query("SELECT tablename FROM pg_tables WHERE schemaname = 'public'")
    if (tables.rowCount === 0) {
      for (const migration of ['20241220144953_add_personal_records', '20241220165930_add_subscription_model']) {
        await client.query(readFileSync('prisma/migrations/' + migration + '/migration.sql', 'utf8'))
      }
    }
    // On a rerun, require the final schema. No reset or implicit upgrade.
    await client.query('SELECT "settings" FROM "User" LIMIT 0')
    await client.query('SELECT "plan" FROM "Subscription" LIMIT 0')
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    await client.end()
  }
}

setup().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
