import { and, asc, count, desc, eq, gte, lte, or, sql } from 'drizzle-orm'
import { isNil } from 'ramda'
import { employees } from '#project/database/schema'
import { getDatabase } from './database'

const EMPLOYEE_PAGE_SIZE = 12

const employeeProjection = {
  id: employees.id,
  name: employees.name,
  profession: employees.profession,
  profile_img: employees.profile_img,
  price: employees.price,
  description: employees.description,
  services: employees.services,
}

function searchCondition(query: string) {
  if (!query) return undefined

  const escapedQuery = query.replace(/[!%_]/g, '!$&')
  const pattern = `%${escapedQuery}%`

  return or(
    sql<boolean>`unaccent(lower(${employees.name})) LIKE unaccent(lower(${pattern})) ESCAPE '!'`,
    sql<boolean>`unaccent(lower(${employees.profession})) LIKE unaccent(lower(${pattern})) ESCAPE '!'`,
  )
}

function employeeOrder(sort: string) {
  const idOrder = sql`${employees.id} COLLATE "C" ASC`

  if (sort === 'name-asc') {
    return [sql`unaccent(lower(${employees.name})) COLLATE "C" ASC`, idOrder] as const
  }
  if (sort === 'price-asc') return [asc(employees.price), idOrder] as const
  if (sort === 'price-desc') return [desc(employees.price), idOrder] as const

  return [asc(employees.catalogOrder), idOrder] as const
}

export async function getEmployeesPage(query: string, sort: string, offset: number, minPrice?: number, maxPrice?: number) {
  const db = getDatabase()
  const condition = and(
    searchCondition(query),
    isNil(minPrice) ? undefined : gte(employees.price, minPrice),
    isNil(maxPrice) ? undefined : lte(employees.price, maxPrice),
  )

  return db.transaction(async (tx) => {
    const [totalRow] = await tx
      .select({ total: count() })
      .from(employees)
      .where(condition)
    const items = await tx
      .select(employeeProjection)
      .from(employees)
      .where(condition)
      .orderBy(...employeeOrder(sort))
      .limit(EMPLOYEE_PAGE_SIZE)
      .offset(offset)

    const total = Number(totalRow?.total ?? 0)

    return {
      items,
      total,
      nextOffset: offset + EMPLOYEE_PAGE_SIZE < total ? offset + EMPLOYEE_PAGE_SIZE : null,
    }
  }, { isolationLevel: 'repeatable read', accessMode: 'read only' })
}

export async function getEmployee(id: string) {
  const [employee] = await getDatabase()
    .select(employeeProjection)
    .from(employees)
    .where(eq(employees.id, id))
    .limit(1)

  return employee
}
