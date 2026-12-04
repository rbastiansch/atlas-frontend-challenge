import { Pool } from 'pg'

let pool: Pool | undefined

export function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL

    if (!connectionString) {
      throw new Error('DATABASE_URL must be set to connect to PostgreSQL.')
    }

    pool = new Pool({
      connectionString,
      connectionTimeoutMillis: 5_000,
    })
    pool.on('error', () => {
      console.error('Unexpected error from an idle PostgreSQL client.')
    })
  }

  return pool
}
