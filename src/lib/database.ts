import { PrismaPg } from '@prisma/adapter-pg'

export function localDatabaseUrl() {
  const url = new URL(process.env.POSTGRES_URL_NON_POOLING || 'about:blank')
  if (
    process.env.COREFLOW_OFFLINE !== '1' ||
    !['postgres:', 'postgresql:'].includes(url.protocol) ||
    !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) ||
    url.pathname !== '/coreflow_offline' || url.search || url.hash
  ) {
    throw new Error('Offline setup requires COREFLOW_OFFLINE=1 and a loopback PostgreSQL URL for coreflow_offline without query parameters.')
  }
  return url.href
}

export function databaseAdapter() {
  const connectionString = process.env.COREFLOW_OFFLINE === '1'
    ? localDatabaseUrl()
    : process.env.POSTGRES_URL_NON_POOLING
  if (!connectionString) throw new Error('Set POSTGRES_URL_NON_POOLING before starting CoreFlow.')
  return new PrismaPg({ connectionString })
}
