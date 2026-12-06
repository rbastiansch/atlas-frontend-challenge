import { drizzle } from 'drizzle-orm/node-postgres'
import * as schema from '#project/database/schema'
import type { CatalogDatabase } from '#project/server/types/database'
import { logServer } from './logger.ts'
import { Database } from '#shared/logger'

let database: CatalogDatabase | undefined

export function getDatabase() {
  if (!database) {
    const connectionString = process.env.DATABASE_URL

    if (!connectionString) {
      throw new Error('DATABASE_URL must be set to connect to PostgreSQL.')
    }

    database = drizzle({
      schema,
      connection: {
        connectionString,
        connectionTimeoutMillis: 5_000,
      },
    })
    database.$client.on('error', () => {
      console.error('Unexpected error from an idle PostgreSQL client.')
      void logServer.error(Database.IdleClientError)
    })
  }

  return database
}
