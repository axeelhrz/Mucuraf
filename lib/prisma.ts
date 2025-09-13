import { PrismaClient } from '@prisma/client'

// Construir URL con flags sin duplicar ? o &
const buildDatabaseUrl = () => {
  const base = process.env.DATABASE_URL ?? ''
  if (!base) return base
  const hasQuery = base.includes('?')
  const sep = hasQuery ? '&' : '?'
  return `${base}${sep}prepared_statements=false&pgbouncer=true`
}

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined
}

const prisma = globalThis.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  datasources: {
    db: {
      url: buildDatabaseUrl(),
    },
  },
})

if (process.env.NODE_ENV !== 'production') globalThis.prisma = prisma

export default prisma