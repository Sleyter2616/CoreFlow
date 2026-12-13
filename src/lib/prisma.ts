import { PrismaClient } from '@prisma/client'
import { databaseAdapter } from './database'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter: databaseAdapter() })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
