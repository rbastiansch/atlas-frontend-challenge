import { z } from 'zod'
import { isValidCatalogPriceRange, parseCatalogPrice } from '#shared/catalog-price'
import { catalogSortValues } from '#shared/catalog-sort'

const catalogSortSchema = z.enum(catalogSortValues)

const priceSchema = z.string().transform(parseCatalogPrice).pipe(z.number()).optional()

export const employeeListQuerySchema = z.object({
  q: z.string().default(''),
  sort: catalogSortSchema.default(''),
  minPrice: priceSchema,
  maxPrice: priceSchema,
  offset: z.string().regex(/^\d+$/).transform(Number).pipe(z.int().nonnegative()).default(0),
}).refine(({ minPrice, maxPrice }) => isValidCatalogPriceRange(minPrice, maxPrice))
