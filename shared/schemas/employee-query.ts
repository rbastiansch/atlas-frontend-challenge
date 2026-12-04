import { z } from 'zod'
import { catalogSortValues } from '../catalog-sort'

const catalogSortSchema = z.enum(catalogSortValues)

export const employeeListQuerySchema = z.object({
  q: z.string().default(''),
  sort: catalogSortSchema.default(''),
  offset: z.string().regex(/^\d+$/).transform(Number).pipe(z.int().nonnegative()).default(0),
})
