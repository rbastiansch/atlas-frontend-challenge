import { createError, defineEventHandler, getQuery } from 'h3'
import { employeePageSchema } from '#shared/schemas/employee'
import { employeeListQuerySchema } from '#shared/schemas/employee-query'
import { getEmployeesPage } from '../../utils/employees'

export default defineEventHandler(async (event) => {
  const query = employeeListQuerySchema.safeParse(getQuery(event))

  if (!query.success) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid query parameters' })
  }

  const { q, sort, offset, minPrice, maxPrice } = query.data
  return employeePageSchema.parse(await getEmployeesPage(q, sort, offset, minPrice, maxPrice))
})
