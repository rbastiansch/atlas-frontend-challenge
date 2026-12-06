import type { z } from 'zod'
import type { employeePageSchema, employeeSchema } from '#shared/schemas/employee'
import type { employeeListQuerySchema } from '#shared/schemas/employee-query'

export type Employee = z.infer<typeof employeeSchema>
export type EmployeePage = z.infer<typeof employeePageSchema>
export type CatalogSort = z.infer<typeof employeeListQuerySchema>['sort']
