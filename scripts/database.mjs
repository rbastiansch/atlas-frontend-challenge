import { sql } from 'drizzle-orm'
import { employees } from '../app/data/employees.ts'
import { getDatabase } from '../server/utils/database.ts'
import { employees as employeeTable } from '../database/schema.ts'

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
  } else {
    await db.transaction(async (tx) => {
      for (const [catalogOrder, employee] of employees.entries()) {
        await tx
          .insert(employeeTable)
          .values({ ...employee, catalogOrder })
          .onConflictDoUpdate({
            target: employeeTable.id,
            set: {
              name: employee.name,
              profession: employee.profession,
              profile_img: employee.profile_img,
              price: employee.price,
              description: employee.description,
              services: [...employee.services],
              catalogOrder,
            },
          })
      }
    })

    console.info(`Seeded ${employees.length} employees.`)
  }
} finally {
  await db.$client.end()
}
