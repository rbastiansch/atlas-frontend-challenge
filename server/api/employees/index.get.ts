import { createError, defineEventHandler, getQuery } from 'h3'
import { employeePageSchema } from '#shared/schemas/employee'
import { employeeListQuerySchema } from '#shared/schemas/employee-query'
import { getEmployeesPage } from '#project/server/utils/employees'
import { measureCatalogDatabase, recordCatalogAttributes } from '#project/server/utils/catalog-request-timing'

export default defineEventHandler(async (event) => {
  const query = employeeListQuerySchema.safeParse(getQuery(event))

  if (!query.success) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid query parameters' })
  }

  const { q, sort, offset, minPrice, maxPrice } = query.data
  recordCatalogAttributes(event, { query: JSON.stringify(query.data) })

  const page = await measureCatalogDatabase(event, () => getEmployeesPage(q, sort, offset, minPrice, maxPrice))
  const response = employeePageSchema.parse(page)
  recordCatalogAttributes(event, {
    response_sample: JSON.stringify(response.items[0] ?? null),
    response_count: response.items.length,
  })
  return response
})
