import { check, integer, numeric, pgTable, text } from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'

export const employees = pgTable('employees', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  profession: text('profession').notNull(),
  initials: text('initials').notNull(),
  profile_img: text('profile_img').notNull(),
  price: numeric('price', { precision: 10, scale: 2, mode: 'number' }).notNull(),
  description: text('description').notNull(),
  services: text('services').array().notNull(),
  catalogOrder: integer('catalog_order').notNull(),
}, table => [
  check('employees_price_nonnegative', sql`${table.price} >= 0`),
  check('employees_catalog_order_nonnegative', sql`${table.catalogOrder} >= 0`),
])
