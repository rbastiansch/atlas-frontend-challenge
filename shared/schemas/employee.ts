import { createSelectSchema } from 'drizzle-zod'
import { z } from 'zod'
import { employees } from '#project/database/schema'

export const employeeSchema = createSelectSchema(employees).omit({ catalogOrder: true })

export const employeePageSchema = z.object({
  items: z.array(employeeSchema),
  total: z.int().nonnegative(),
  nextOffset: z.int().nonnegative().nullable(),
})
