import { createError, defineEventHandler, getRouterParam } from 'h3'
import { z } from 'zod'
import { employeeSchema } from '#shared/schemas/employee'
import { getEmployee } from '#project/server/utils/employees'
import { measureCatalogDatabase } from '#project/server/utils/catalog-request-timing'

const employeeIdSchema = z.string().regex(/\S/)

export default defineEventHandler(async (event) => {
  const id = employeeIdSchema.safeParse(getRouterParam(event, 'id', { decode: true }))
  const employee = id.success ? await measureCatalogDatabase(event, () => getEmployee(id.data)) : undefined

  if (!employee) {
    throw createError({ statusCode: 404, statusMessage: 'Employee not found' })
  }

  return employeeSchema.parse(employee)
})
