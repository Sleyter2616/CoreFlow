import 'dotenv/config'
import { defineConfig } from 'prisma/config'
import { databaseAdapter } from './src/lib/database'

// Use only npm-distributed components for client generation and local setup.
// Leave connected environments on the regular Prisma migration engine.
const useJs = process.env.COREFLOW_OFFLINE === '1' || process.argv.includes('generate')

export default defineConfig(useJs ? {
  experimental: { adapter: true },
  engine: 'js',
  adapter: async () => databaseAdapter(),
  migrations: { seed: 'npm run seed' },
} : {})
