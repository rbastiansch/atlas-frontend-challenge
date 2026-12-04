import type { drizzle } from 'drizzle-orm/node-postgres'
import type * as schema from '../../database/schema.ts'

export type CatalogDatabase = ReturnType<typeof drizzle<typeof schema>>
