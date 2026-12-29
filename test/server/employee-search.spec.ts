import type { Logger } from 'drizzle-orm/logger'
import { drizzle } from 'drizzle-orm/node-postgres'
import { expect, it, vi } from 'vitest'
import * as schema from '#project/database/schema'
import * as catalogDatabase from '#project/server/utils/database'
import { getEmployeesPage } from '#project/server/utils/employees'

it('searches for an apostrophe literally and binds the text as SQL parameters', async () => {
  const database = catalogDatabase.getDatabase()
  const logQuery = vi.fn<Logger['logQuery']>()
  const instrumentedDatabase = drizzle({ client: database.$client, schema, logger: { logQuery } })
  const getDatabase = vi.spyOn(catalogDatabase, 'getDatabase').mockReturnValue(instrumentedDatabase)
  const search = "D'Ávila"
  const pattern = `%${search}%`

  try {
    await expect(getEmployeesPage(search, '', 0)).resolves.toEqual({
      items: [],
      total: 0,
      nextOffset: null,
    })

    const selects = logQuery.mock.calls.filter(([statement]) => statement.startsWith('select '))
    expect(selects).toHaveLength(2)
    for (const [statement, parameters] of selects) {
      expect(statement).toContain('LIKE unaccent(lower($1))')
      expect(statement).toContain('LIKE unaccent(lower($2))')
      expect(statement).not.toContain(search)
      expect(parameters.slice(0, 2)).toEqual([pattern, pattern])
    }
  }
  finally {
    getDatabase.mockRestore()
    await database.$client.end()
  }
})
