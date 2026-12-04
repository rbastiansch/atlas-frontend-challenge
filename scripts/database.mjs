import { readdir, readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { getPool } from '../server/utils/database.ts'

const scriptDirectory = dirname(fileURLToPath(import.meta.url))
const command = process.argv[2]

if (!['migrate', 'seed'].includes(command)) {
  throw new Error('Usage: node scripts/database.mjs <migrate|seed>')
}

async function withTransaction(operation) {
  const pool = getPool()
  const client = await pool.connect()

  try {
    await client.query('BEGIN')
    await operation(client)
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
    await pool.end()
  }
}

if (command === 'migrate') {
  const migrationDirectory = resolve(scriptDirectory, '../database/migrations')
  const filenames = (await readdir(migrationDirectory)).filter(name => name.endsWith('.sql')).sort()

  await withTransaction(async (client) => {
    for (const filename of filenames) {
      const migration = await readFile(resolve(migrationDirectory, filename), 'utf8')
      await client.query(migration)
    }
  })
  console.info('Database migration completed.')
} else {
  const workersUrl = pathToFileURL(resolve(scriptDirectory, '../app/data/workers.ts'))
  const { workers } = await import(workersUrl.href)

  await withTransaction(async (client) => {
    const values = []
    const rows = workers.map((worker, index) => {
      const offset = index * 9
      values.push(
        worker.id,
        worker.name,
        worker.profession,
        worker.initials,
        worker.profile_img,
        worker.price,
        worker.description,
        worker.services,
        index,
      )

      return `(${Array.from({ length: 9 }, (_, column) => `$${offset + column + 1}`).join(', ')})`
    })

    await client.query(
      `INSERT INTO workers (id, name, profession, initials, profile_img, price, description, services, catalog_order)
       VALUES ${rows.join(', ')}
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name,
         profession = EXCLUDED.profession,
         initials = EXCLUDED.initials,
         profile_img = EXCLUDED.profile_img,
         price = EXCLUDED.price,
         description = EXCLUDED.description,
         services = EXCLUDED.services,
         catalog_order = EXCLUDED.catalog_order`,
      values,
    )
  })

  console.info(`Seeded ${workers.length} workers.`)
}
