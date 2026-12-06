import type { drizzle } from 'drizzle-orm/node-postgres'
import type * as schema from '#project/database/schema'

export type CatalogDatabase = ReturnType<typeof drizzle<typeof schema>>
