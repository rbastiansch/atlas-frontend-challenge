import { createError, defineEventHandler, getRouterParam } from 'h3'
import { employeeSchema } from '#shared/schemas/employee'
import { getEmployee } from '../../utils/employees'
import { measureCatalogDatabase } from '../../utils/catalog-request-timing'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const employee = id === undefined ? undefined : await measureCatalogDatabase(event, () => getEmployee(id))

  if (!employee) {
    throw createError({ statusCode: 404, statusMessage: 'Employee not found' })
  }

  return employeeSchema.parse(employee)
})
