import { sql } from 'drizzle-orm'
import { employees } from '#project/app/data/employees'
import { getDatabase } from '#project/server/utils/database'
import { employees as employeeTable } from '#project/database/schema'

async function run() {
  const command = process.argv[2]
  const isSupportedCommand = command === 'init' || command === 'seed'

  if (!isSupportedCommand) {
    throw new Error('Usage: node scripts/database.mjs <init|seed>')
  }

  const db = getDatabase()

  try {
    if (command === 'init') {
      await db.execute(sql`CREATE EXTENSION IF NOT EXISTS unaccent`)
      console.info('Database extension initialization completed.')
      return
    }

    const rows = employees.map((employee, catalogOrder) => ({ ...employee, catalogOrder }))

    await db.insert(employeeTable).values(rows).onConflictDoUpdate({
      target: employeeTable.id,
      set: {
        name: sql`excluded.name`,
        profession: sql`excluded.profession`,
        profile_img: sql`excluded.profile_img`,
        price: sql`excluded.price`,
        description: sql`excluded.description`,
        services: sql`excluded.services`,
        catalogOrder: sql`excluded.catalog_order`,
      },
    })

    console.info(`Seeded ${employees.length} employees.`)
  } finally {
    await db.$client.end()
  }
}

await run()
